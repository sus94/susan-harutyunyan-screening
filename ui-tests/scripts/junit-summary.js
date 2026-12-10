// Turns the JUnit XML that Cypress writes (one file per spec, see
// cypress.config.js) into a Markdown summary of the run. In GitHub Actions it is
// appended to $GITHUB_STEP_SUMMARY, so the results show on the run's page
// without downloading anything.
//
// Usage: node scripts/junit-summary.js <title> <results dir> [report url]

const fs = require("fs");
const path = require("path");

const [title = "Test results", resultsDir = "cypress/results", reportUrl] = process.argv.slice(2);

const decode = (s) =>
    s
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .replace(/&amp;/g, "&");

const attrs = (tag) => {
    const out = {};
    for (const [, key, value] of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) out[key] = decode(value);
    return out;
};

// Markdown table cells: no line breaks, no column separators.
const cell = (s) => s.replace(/\r?\n/g, " ").replace(/\|/g, "\\|");

const formatTime = (seconds) => {
    const s = Math.round(seconds);
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
};

const files = fs.existsSync(resultsDir)
    ? fs.readdirSync(resultsDir).filter((f) => f.endsWith(".xml"))
    : [];

const specs = [];
const failures = [];

for (const file of files.sort()) {
    const xml = fs.readFileSync(path.join(resultsDir, file), "utf8");
    const specTag = xml.match(/<testsuite\b[^>]*\bfile="[^"]*"[^>]*>/);
    const spec = specTag ? path.basename(attrs(specTag[0]).file) : file;
    const counts = { spec, passed: 0, failed: 0, skipped: 0, time: 0 };

    for (const [, open, body = ""] of xml.matchAll(
        /<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g,
    )) {
        const test = attrs(open);
        counts.time += Number(test.time) || 0;
        const failure = body.match(/<(failure|error)\b([^>]*)>/);
        if (failure) {
            counts.failed++;
            failures.push({ spec, name: test.name, message: attrs(failure[2]).message || "" });
        } else if (/<skipped\b/.test(body)) {
            counts.skipped++;
        } else {
            counts.passed++;
        }
    }
    specs.push(counts);
}

const total = specs.reduce(
    (t, s) => ({
        passed: t.passed + s.passed,
        failed: t.failed + s.failed,
        skipped: t.skipped + s.skipped,
        time: t.time + s.time,
    }),
    { passed: 0, failed: 0, skipped: 0, time: 0 },
);

const lines = [];

if (!specs.length) {
    lines.push(
        `## ⚠️ ${title}`,
        "",
        "No test results were produced. Check the **Run Cypress** step log.",
    );
} else {
    const icon = total.failed ? "❌" : "✅";
    lines.push(
        `## ${icon} ${title}`,
        "",
        `**${total.passed} passed** · **${total.failed} failed** · ${total.skipped} skipped · ${formatTime(total.time)}`,
        "",
        "| Spec | Passed | Failed | Skipped | Time |",
        "| ---- | -----: | -----: | ------: | ---: |",
        ...specs.map(
            (s) =>
                `| ${s.failed ? "❌" : "✅"} \`${s.spec}\` | ${s.passed} | ${s.failed} | ${s.skipped} | ${formatTime(s.time)} |`,
        ),
    );

    if (failures.length) {
        lines.push(
            "",
            "### Failed tests",
            "",
            "| Spec | Test | Error |",
            "| ---- | ---- | ----- |",
        );
        for (const f of failures) {
            const message = f.message.length > 300 ? `${f.message.slice(0, 300)}…` : f.message;
            lines.push(`| \`${f.spec}\` | ${cell(f.name)} | ${cell(message)} |`);
        }
    }
}

if (reportUrl) {
    lines.push(
        "",
        `**Full HTML report** with a screenshot of each failure: [download](${reportUrl}) (a single \`.html\` file, opens in any browser).`,
    );
}

console.log(lines.join("\n"));

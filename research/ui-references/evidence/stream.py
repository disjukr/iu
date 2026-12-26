"""Read only public app JSX files from revision-pinned archives, without extracting or running them."""
import csv
import json
from pathlib import Path
import re
import subprocess
import sys
import tarfile

HERE = Path(__file__).resolve().parent
SKIP = re.compile(
    r"(^|[/.])(__tests__|__mocks__|__fixtures__|__snapshots__|__generated__|"
    r"stories|story|storybook|tests?|testing|spec|e2e|mocks?|fixtures?|generated|"
    r"dist|build|node_modules|examples?|playground|docs?|icons?|svg|emails?)([/.]|$)",
    re.I,
)


def send(repo, commit, roots, cache):
    archive = cache / f"{repo.replace('/', '-')}-{commit}.tgz"
    if not archive.exists():
        temp = archive.with_suffix(".part")
        subprocess.run([
            "curl", "-fsSL", "--proto", "=https", "--max-time", "300",
            "--max-filesize", "220000000", "-o", str(temp),
            f"https://codeload.github.com/{repo}/tar.gz/{commit}",
        ], check=True)
        temp.replace(archive)
    with tarfile.open(archive, "r|gz") as files:
        for item in files:
            prefix, _, path = item.name.partition("/")
            if not prefix.endswith("-" + commit):
                raise ValueError(f"Unexpected root for {repo}")
            if (not item.isfile() or not path.startswith(tuple(roots.split()))
                    or not path.endswith((".tsx", ".jsx", ".js"))
                    or SKIP.search(path) or item.size > 1_000_000):
                continue
            text = files.extractfile(item).read().decode("utf-8", errors="replace")
            if "<" in text:
                print(json.dumps([repo, commit, path, text], ensure_ascii=False))


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    directory.mkdir(parents=True, exist_ok=True)
    with (HERE / "apps.tsv").open() as manifest:
        for app in csv.DictReader(manifest, delimiter="\t"):
            send(app["repository"], app["commit"], app["paths"], directory)

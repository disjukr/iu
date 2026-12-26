"""Count examples and distinct design-system labels in The Component Gallery."""

import csv
from html.parser import HTMLParser
from pathlib import Path
import sys
import time
from urllib.request import urlopen


class Examples(HTMLParser):
    def __init__(self):
        super().__init__()
        self.systems = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "li" and fields.get("data-design-system-name"):
            self.systems.append(fields["data-design-system-name"])


def measure(url, html):
    page = Examples()
    page.feed(html)
    if not page.systems:
        raise ValueError(f"No example metadata on {url}")
    return [url.rsplit("/", 1)[1], len(page.systems), len(set(page.systems)), url]


def main():
    # Keep the selection fixed. A newly listed category needs a manual scope review.
    with Path(__file__).with_name("gallery.tsv").open(encoding="utf-8") as source:
        reader = csv.reader(source, delimiter="\t")
        out = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
        out.writerow(next(reader))
        for _, _, _, url in reader:
            if not url.startswith("https://component.gallery/components/"):
                raise ValueError(url)
            with urlopen(url, timeout=30) as response:
                out.writerow(measure(url, response.read().decode("utf-8")))
            time.sleep(1.5)


if __name__ == "__main__":
    main()

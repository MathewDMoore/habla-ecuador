"""Run the actual native link normalizer independently of UIKit on macOS."""
from pathlib import Path
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
swift = (root / "ios/HablaEcuador/HablaEcuadorApp.swift").read_text()
begin = "// BEGIN NATIVE YOUTUBE EXTERNAL LINKS"
end = "// END NATIVE YOUTUBE EXTERNAL LINKS"
helper = swift.split(begin, 1)[1].split(end, 1)[0]
checks = r'''
func destination(_ input: String) -> String? {
    NativeYouTubeExternalLink.destination(for: URL(string: input)!)?.absoluteString
}
let id = "zucN-uBedlg"
let watch = "https://www.youtube.com/watch?v=" + id
for host in ["www.youtube-nocookie.com", "youtube-nocookie.com", "www.youtube.com", "youtube.com"] {
    precondition(destination("https://" + host + "/embed/" + id) == watch)
    precondition(destination("https://" + host + "/embed/" + id + "?start=29&origin=https%3A%2F%2Fexample.com") == watch + "&t=29")
    precondition(destination("https://" + host + "/embed/" + id + "?t=1m30s") == watch + "&t=1m30s")
    precondition(destination("https://" + host + "/embed/bad") == nil)
    precondition(destination("https://" + host + "/embed/" + id + "/extra") == nil)
}
precondition(destination("https://www.youtube-nocookie.com/") == nil)
precondition(destination("https://www.youtube.com/watch?v=" + id) == watch)
precondition(destination("https://youtu.be/" + id) == "https://youtu.be/" + id)
precondition(destination("https://example.org/embed/" + id) == "https://example.org/embed/" + id)
precondition(destination("https://youtube-nocookie.com.evil.example/embed/" + id) == "https://youtube-nocookie.com.evil.example/embed/" + id)
precondition(destination("https://www.youtube.com/embed/" + id + "?start=bad") == watch)
print("Native external YouTube URLs validated; raw embeds are never opened standalone.")
'''
with tempfile.TemporaryDirectory() as tmp:
    source = Path(tmp) / "check.swift"
    source.write_text("import Foundation\n" + helper + "\n" + checks)
    subprocess.run(["swift", str(source)], check=True)

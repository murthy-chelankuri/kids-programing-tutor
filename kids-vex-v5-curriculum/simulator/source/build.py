import sys, os
here = os.path.dirname(os.path.abspath(__file__))
page = open(os.path.join(here, "page.html")).read()
libs = ('<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js"></script>\n'
        '<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"></script>\n'
        '<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>\n'
        '<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js"></script>\n')
inline = "".join(f"<script>\n{open(os.path.join(here, f)).read()}\n</script>\n" for f in ["robots.js", "robot_svg.js", "sim_core.js", "runtime.js", "examples.js", "view3d.js", "ui.js"])
artifact = page + "\n" + libs + inline
open(os.path.join(here, "rover-simulator.html"), "w").write(artifact)
# standalone copy for the repo: full document skeleton
head, _, body = page.partition("<style>")
style, _, markup = body.partition("</style>")
standalone = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
              '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
              + head + "<style>" + style + "</style>\n</head>\n<body>\n" + markup + "\n" + libs + inline + "</body>\n</html>\n")
open(os.path.join(here, "index.html"), "w").write(standalone)
print(len(artifact) // 1024, "KB artifact,", len(standalone) // 1024, "KB standalone")

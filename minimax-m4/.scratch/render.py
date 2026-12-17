import sys, gi
gi.require_version('Rsvg', '2.0')
from gi.repository import Rsvg
import cairo
src, dst = sys.argv[1], sys.argv[2]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
h = Rsvg.Handle.new_from_file(src)
W = int(512 * scale)
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, W)
c = cairo.Context(s)
c.set_source_rgb(1, 1, 1); c.paint()
c.scale(scale, scale)
h.render_cairo(c)
s.write_to_png(dst)
print('rendered', dst)

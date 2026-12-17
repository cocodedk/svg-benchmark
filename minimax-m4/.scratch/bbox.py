import sys, re
svg = open(sys.argv[1]).read()
x0,y0,x1,y1 = map(float, sys.argv[2:6])
# crude: iterate top-level-ish path elements, compute bbox from numbers in d
for m in re.finditer(r'<path ([^>]*)>', svg):
    at = m.group(1)
    d = re.search(r'd="([^"]*)"', at).group(1)
    nums = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', d)]
    xs = nums[0::2]; ys = nums[1::2]
    if not xs: continue
    bx0,bx1,by0,by1 = min(xs),max(xs),min(ys),max(ys)
    if bx1 >= x0 and bx0 <= x1 and by1 >= y0 and by0 <= y1 and (bx1-bx0) < 200 and (by1-by0) < 80:
        print(round(bx0),round(by0),round(bx1),round(by1), at[:150].replace('\n',' '))

import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from render_depth_chart import PROFILES,ZONES,render,y_at,overlap
class DepthChartTest(unittest.TestCase):
    def test_data_and_linear_scale(self):
        self.assertEqual([z[0] for z in ZONES],[0,200,1000,4000,6000])
        self.assertEqual(y_at(5500,100,300),200)
        with self.assertRaises(ValueError):y_at(float('nan'),100,300)
    def test_both_aspects(self):
        for aspect,p in PROFILES.items():
            for d in [0,200,1000,6000,11000]:
                im,boxes=render(aspect,d)
                self.assertEqual(im.size,p['wh'])
                self.assertEqual(len(boxes),14)
                self.assertFalse(any(overlap(a,b) for i,a in enumerate(boxes) for b in boxes[i+1:]))
if __name__=='__main__':unittest.main()

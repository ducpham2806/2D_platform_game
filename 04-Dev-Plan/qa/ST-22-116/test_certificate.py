import unittest

import numpy as np

from analyze import verify
from certificate import find_witness


class WitnessTests(unittest.TestCase):
    def test_shared_origin(self):
        points = np.array([[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]])
        g = np.zeros((2, 6995, 3))
        ids = [17, 22, 500, 6000]
        g[0, ids] = points
        g[1, ids] = points * 2
        self.assertEqual(find_witness(g), ids)
        for i in range(2):
            self.assertAlmostEqual(verify(g[i, ids])['radius'], (i+1)/np.sqrt(3))

    def test_no_shared_witness(self):
        g = np.array([[*np.eye(3), [-1., -1., -1.]]] * 2)
        for point in ([1., 1., 1.], [-1., -1., 0.], [0., 0., 0.]):
            g[1, 3] = point
            self.assertIsNone(find_witness(g))


if __name__ == '__main__':
    unittest.main()

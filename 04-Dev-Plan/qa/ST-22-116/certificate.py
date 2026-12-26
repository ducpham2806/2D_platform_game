"""Search for a shared four-vertex certificate at both difference steps."""

from itertools import combinations

import numpy as np


def _candidates(g, rng):
    n = g.shape[1]
    if n <= 32:
        yield np.array(list(combinations(range(n), 4)))
        return

    # Include support points so a rare direction can survive heavy clustering.
    directions = rng.standard_normal((128, 3))
    extremes = np.unique((g.mean(axis=0) @ directions.T).argmax(axis=0))
    strength = np.linalg.norm(g, axis=2).min(axis=0)
    strongest = np.argsort(-strength, kind="stable")[:256]
    for pool in (extremes, strongest, np.arange(n)):
        if len(pool) < 4:
            continue
        if len(pool) <= 32:
            yield np.array(list(combinations(pool, 4)))
        else:
            sample = np.sort(rng.choice(pool, size=(32768, 4)), axis=1)
            yield sample[(np.diff(sample, axis=1) > 0).all(axis=1)]


def find_witness(gradients):
    """Return four original indices, or None if the search is inconclusive."""
    g = np.asarray(gradients, dtype=float)
    valid = np.isfinite(g).all(axis=(0, 2)) & (g != 0).any(axis=2).all(axis=0)
    indices = np.flatnonzero(valid)
    if len(indices) < 4:
        return None
    g = g[:, indices]
    g /= np.abs(g).max()

    best, best_score = None, 0.0
    for ids in _candidates(g, np.random.default_rng(116)):
        points = g[:, ids]
        # Signed minors span the nullspace of the 3 x 4 gradient matrix.
        # Equal strict signs imply positive weights after normalization.
        a, b, c, d = points.transpose(2, 0, 1, 3)
        ab, cd = np.cross(a, b), np.cross(c, d)
        minors = np.stack([(b * cd).sum(-1), -(a * cd).sum(-1),
                           (d * ab).sum(-1), -(c * ab).sum(-1)], axis=-1)
        inside = ((minors > 0).all(axis=2) | (minors < 0).all(axis=2)).all(axis=0)
        if not inside.any():
            continue
        points = points[:, inside]
        weights = minors[:, inside]
        weights /= weights.sum(axis=2, keepdims=True)
        margin = weights.min(axis=(0, 2))

        # Centering tests affine rank independently of vertex ordering.
        centered = points - points.mean(axis=2, keepdims=True)
        singular = np.linalg.svd(centered, compute_uv=False)
        ratio = (singular[..., -1] / singular[..., 0]).min(axis=0)
        strength = singular[..., -1].min(axis=0)
        drift = np.linalg.norm(points[0] - points[1], axis=(1, 2))
        score = margin * np.sqrt(ratio * strength) * strength / np.maximum(strength + drift, 1e-30)
        score[(margin < 1e-6) | (ratio < 1e-6)] = 0
        winner = score.argmax()
        if score[winner] > best_score:
            best_score = score[winner]
            best = indices[ids[inside][winner]].tolist()
    return best

"""Derive a compact 2 degree peak-richness grid from El-Gabbas (2026).
Run with n_sp_20.tif from total.zip, doi:10.5281/zenodo.17591681.
This records the highest local species count in each bin, not a regional sum.
"""
import sys
import numpy as np
import rasterio
with rasterio.open(sys.argv[1]) as f:
    grid=f.read(1,masked=True).filled(0)
    assert grid.shape==(1080,2160)
    peaks=grid.reshape(90,12,180,12).max(axis=(1,3))
    assert peaks.max()<65536
    peaks.astype('<u2').tofile('assets/richness.bin')

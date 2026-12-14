"""Build the terrestrial vertebrate diversity index from Zheng & Yu (2026).
Usage: python scripts/diversity.py path/to/PD land.json
"""
from pathlib import Path
import json
import sys
import numpy as np
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin

transform = from_origin(-180, 90, 1, 1)
shape = (180, 360)
land = rasterize([json.loads(Path(sys.argv[2]).read_text())], out_shape=shape, transform=transform)
layers = []
for taxon in ['Amphibians', 'Birds', 'Mammals', 'Reptiles']:
    with rasterio.open(Path(sys.argv[1])/taxon/f'PD_100km_{taxon}_2010.tif') as f:
        array = f.read(1)
        assert np.isfinite(array).all() and array.min()>=0
        # Normalize the four groups separately so that species-rich clades
        # don't dominate the signal just by having longer trees.
        scale = np.percentile(array[array > 0], 99.5)
        normalized = np.minimum(array / scale, 1)
        layer = np.zeros(shape)
        reproject(normalized, layer, src_transform=f.transform, src_crs=f.crs,
                  dst_transform=transform, dst_crs='EPSG:4326',
                  resampling=Resampling.bilinear)
        layers.append(layer)
index = np.mean(layers, axis=0) * land
grid = np.rint(1000 * index).astype('<u2')
grid.tofile('assets/diversity.bin')
print('Count, median and peak:', np.count_nonzero(grid), np.median(grid[grid>0]), grid.max())
for name, lat, lon in [('Amazon',-4.5,-64.5),('Sahara',24.5,12.5),('Congo',0.5,21.5),
                       ('Florida',27.5,-81.5),('Borneo',1.5,115.5)]:
    y, x = int(90-lat), int(lon+180)
    print(name,grid[y,x], np.mean(grid[y-4:y+5,x-4:x+5]))

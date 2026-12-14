"""Mass-weight the B23 AAG21 table, combining isotopes by element."""
import sys
import numpy as np
from collections import defaultdict
data = np.genfromtxt(sys.argv[1], names=True)
elements = defaultdict(float)
for name in data.dtype.names[18:]:
    elements[name.rstrip('0123456789')] += float(np.trapezoid(data[name], data['mass_sun'])) * 100
print({k:round(v,4) for k,v in sorted(elements.items(), key=lambda kv:-kv[1])})
print(sum(elements.values()))

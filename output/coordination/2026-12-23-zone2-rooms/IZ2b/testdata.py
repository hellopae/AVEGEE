from pathlib import Path
D=Path(__file__).parent
keys=[k for k in ['dab','lan','krajok','sawan','tea','canteen'] if (D/(k+'.samples')).exists()]
Path('tests/helpers/iz2b-points.mjs').write_text('// Last walkable cells just behind the painted bases.\nexport const edges={\n'+''.join('  '+k+':'+(D/(k+'.points')).read_text().strip()+',\n' for k in keys)+'};\n\n// Native alpha probes on both sides of the edges.\nexport const probes={\n'+''.join((D/(k+'.samples')).read_text() for k in keys)+'};\n')

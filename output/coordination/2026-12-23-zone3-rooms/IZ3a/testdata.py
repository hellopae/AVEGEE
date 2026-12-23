from pathlib import Path
D=Path(__file__).parent
keys=[k for k in ['sala','krata','tarang','ngiw','lokan'] if (D/(k+'.samples')).exists()]
p=Path('tests/helpers/iz3a-points.mjs')
p.write_text('// Last walkable cells on the 1000 × 535 grid.\nexport const contacts={\n'+''.join('  '+k+':'+(D/(k+'.points')).read_text().strip()+',\n' for k in keys)+'};\n\n// Native source pixels [x,y,opaque], paired across the painted edges.\nexport const samples={\n'+''.join('  '+k+':{\n'+(D/(k+'.samples')).read_text()+'  },\n' for k in keys)+'};\n')

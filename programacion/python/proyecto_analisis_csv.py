"""Mini-proyecto de análisis exploratorio CSV, sin dependencias externas.
Uso: python proyecto_analisis_csv.py datos.csv
Resume faltantes y columnas numéricas; útil como primer paso de un EDA.
"""
import csv, sys, math
from collections import Counter
from pathlib import Path
def main(path):
    with Path(path).open(encoding="utf-8-sig", newline="") as f:
        rows=list(csv.DictReader(f))
    if not rows: raise SystemExit("El CSV está vacío o no tiene encabezados.")
    print(f"Registros: {len(rows)} | Variables: {len(rows[0])}")
    for col in rows[0]:
        vals=[r.get(col,"").strip() for r in rows]
        valid=[v for v in vals if v]
        print(f"\n{col}: {len(vals)-len(valid)} faltantes ({(len(vals)-len(valid))/len(vals):.1%})")
        nums=[]
        for v in valid:
            try:
                n=float(v)
                if math.isfinite(n): nums.append(n)
            except ValueError: pass
        if nums and len(nums)==len(valid):
            print(f"  media={sum(nums)/len(nums):.3f}, mínimo={min(nums):.3f}, máximo={max(nums):.3f}")
        else:
            for value,count in Counter(valid).most_common(5):
                print(f"  {value[:40]}: {count}")
if __name__=="__main__":
    if len(sys.argv)!=2: raise SystemExit("Uso: python proyecto_analisis_csv.py archivo.csv")
    main(sys.argv[1])

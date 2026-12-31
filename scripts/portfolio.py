"""Build public portfolio data from the single workbook; no runtime Excel parser."""
import datetime as dt
import json, math, posixpath, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
NS={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}

def workbook(path):
    with zipfile.ZipFile(path) as z:
        shared=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            shared=[''.join(t.text or '' for t in si.findall('.//m:t',NS)) for si in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        book=ET.fromstring(z.read('xl/workbook.xml'))
        if book.find('m:workbookPr',NS) is not None and book.find('m:workbookPr',NS).get('date1904') in ('1','true'): raise ValueError('Use the standard 1900 date system or ISO text dates.')
        rel={x.get('Id'):x.get('Target') for x in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
        out={}
        for sh in book.findall('m:sheets/m:sheet',NS):
            if sh.get('name') not in ('Performance','Holdings','Summary'): continue
            target=rel[sh.get('{'+NS['r']+'}id')]; target=target.lstrip('/') if target.startswith('/') else posixpath.normpath('xl/'+target)
            rows=[]
            for row in ET.fromstring(z.read(target)).findall('m:sheetData/m:row',NS):
                cells={}
                for c in row.findall('m:c',NS):
                    col=re.match(r'[A-Z]+',c.get('r')).group(); t=c.get('t'); v=c.find('m:v',NS)
                    if c.find('m:f',NS) is not None: raise ValueError(f'{sh.get("name")} {c.get("r")}: paste values, not formulas.')
                    if t=='inlineStr': val=''.join(x.text or '' for x in c.findall('.//m:t',NS))
                    elif v is None or v.text is None: val=''
                    elif t=='s': val=shared[int(v.text)]
                    elif t in ('str','d'): val=v.text
                    elif t in ('e','b'): raise ValueError(f'Invalid cell {c.get("r")}')
                    else: val=float(v.text)
                    cells[col]=val
                if any(v!='' for v in cells.values()): rows.append((int(row.get('r')),cells))
            out[sh.get('name')]=rows
        return out

def records(book,name,headers):
    rows=book.get(name,[]); cols=[chr(65+i) for i in range(len(headers))]
    if not rows or rows[0][0]!=1 or [rows[0][1].get(c,'') for c in cols]!=headers: raise ValueError(f'{name}: do not rename sheet or headers.')
    return [(n,[cells.get(c,'') for c in cols]) for n,cells in rows[1:]]

def date(v):
    if isinstance(v,(float,int)): return (dt.date(1899,12,30)+dt.timedelta(days=int(v))).isoformat()
    return dt.date.fromisoformat(str(v).strip()).isoformat()
def num(v):
    if v=='': raise ValueError('Required number missing')
    n=float(v)
    if not math.isfinite(n): raise ValueError('Number must be finite')
    return n

def convert(path):
    b=workbook(path); perf=[]; holdings=[]
    summary=dict(v for _,v in records(b,'Summary',['Field','Value']))
    for n,(day,p,bench) in records(b,'Performance',['Date','Portfolio index','Benchmark index']):
        p,bench=num(p),num(bench)
        if min(p,bench)<=0: raise ValueError(f'Performance row {n}: index levels must be positive.')
        perf.append(dict(date=date(day),portfolio=p,benchmark=bench))
    perf.sort(key=lambda x:x['date'])
    if len({x['date'] for x in perf})!=len(perf): raise ValueError('Duplicate performance dates.')
    if perf and not str(summary.get('Benchmark name','')).strip(): raise ValueError('Enter benchmark name in Summary.')
    for n,(company,ticker,sector,weight,rationale) in records(b,'Holdings',['Company','Ticker','Sector','Weight (%)','Investment rationale']):
        weight=num(weight)
        if not str(company).strip() or not str(sector).strip() or not 0<=weight<=100: raise ValueError(f'Holdings row {n}: company, sector and valid weight required.')
        holdings.append(dict(company=str(company),ticker=str(ticker),sector=str(sector),weight=weight,rationale=str(rationale)))
    if holdings and abs(sum(x['weight'] for x in holdings)-100)>0.05: raise ValueError('Holding weights must total 100% (including cash).')
    asof=date(summary['Holdings as of']) if summary.get('Holdings as of','')!='' else None
    if holdings and not asof: raise ValueError('Enter Holdings as of in Summary.')
    xirr=num(summary['Portfolio XIRR (%)']) if summary.get('Portfolio XIRR (%)','')!='' else None
    if xirr is not None and not perf: raise ValueError('XIRR requires performance observations.')
    if perf:
        p,b=perf[0]['portfolio'],perf[0]['benchmark']; peak=p; dd=0
        for x in perf:
            peak=max(peak,x['portfolio']); dd=min(dd,x['portfolio']/peak-1); x['portfolio']=100*x['portfolio']/p; x['benchmark']=100*x['benchmark']/b
        benchmark_return=perf[-1]['benchmark']-100 if len(perf)>1 else None
        drawdown=dd*100 if len(perf)>1 else None
    else: benchmark_return=drawdown=None
    return dict(performance=perf,holdings=holdings,holdingsAsOf=asof,benchmarkName=str(summary.get('Benchmark name','')),xirr=xirr,benchmarkReturn=benchmark_return,drawdown=drawdown,methodology=str(summary.get('Methodology','')))

if __name__=='__main__':
    try:
        data=convert(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'data/Portfolio.xlsx')
        output=Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'src/data/portfolio.generated.mjs'
        output.write_text('export default '+json.dumps(data,ensure_ascii=False,allow_nan=False)+';\n',encoding='utf-8')
        print(f"Portfolio validated: {len(data['performance'])} observations, {len(data['holdings'])} holdings.")
    except Exception as e: sys.exit('Portfolio validation failed: '+str(e))

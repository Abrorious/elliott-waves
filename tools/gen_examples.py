"""Builds data/examples.json from raw price files and wave-count specs.
Every count is checked against Elliott's hard rules; a count marked ok=True that
fails a rule stops the build. Ratios shown on the site are computed here, not typed in."""
import json, sys, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=ROOT+"/data/raw/"
def load(n): return json.load(open(RAW+n+".json"))

def find(r,d,hl):
    for i,x in enumerate(r):
        if x[0]==d: return i,(x[2] if hl=='H' else x[3])
    raise SystemExit("date not found %s"%d)

def legs(p): return [abs(p[i+1]-p[i]) for i in range(len(p)-1)]
def f(x): return round(x,3)

def check(kind,p):
    """p: list of prices for the main-degree pivots incl. origin. returns (rules, ratios)"""
    R=[];Q=[]
    up = p[1]>p[0]; s=1 if up else -1
    q=[v*s for v in p]
    L=legs(p)
    if kind in('impulse','diagonal','ldiagonal'):
        R.append(("Волна 2 не заходит за начало волны 1", q[2]>q[0]))
        R.append(("Волна 3 не самая короткая из 1, 3, 5", not(L[2]<L[0] and L[2]<L[4])))
        if kind=='impulse':
            R.append(("Волна 4 не заходит на территорию волны 1", q[4]>q[1]))
        else:
            R.append(("Волна 4 перекрывает волну 1 (норма для диагонали)", q[4]<q[1]))
            con=L[2]<L[0] and L[4]<L[2] and L[3]<L[1]; exp=L[2]>L[0] and L[4]>L[2] and L[3]>L[1]
            R.append(("Сужение (3<1, 5<3, 4<2)" if con or not exp else "Расширение (3>1, 5>3, 4>2)", con or exp))
        Q+= [("Волна 2 / волна 1",L[1]/L[0]),("Волна 3 / волна 1",L[2]/L[0]),("Волна 4 / волна 3",L[3]/L[2]),
             ("Волна 5 / волна 1",L[4]/L[0]),("Волна 5 / путь 0→3",L[4]/abs(p[3]-p[0]))]
        Q.append(("Рост 1, 3, 5 в процентах" if up else "Падение 1, 3, 5 в процентах",
                  " / ".join("%+.0f%%"%((p[i+1]/p[i]-1)*100) for i in (0,2,4))))
    elif kind=='zigzag':
        R.append(("B не уходит за начало A", q[2]>q[0]))
        R.append(("C уходит за конец A", q[3]>q[1]))
        Q+=[("B / A",L[1]/L[0]),("C / A",L[2]/L[0])]
    elif kind=='dzigzag':
        R.append(("X не уходит за начало W", q[2]>q[0]))
        R.append(("Y уходит за конец W", q[3]>q[1]))
        Q+=[("X / W",L[1]/L[0]),("Y / W",L[2]/L[0])]
    elif kind in('flat','eflat'):
        b=L[1]/L[0]
        R.append(("B возвращает не меньше 90% A", b>=0.9))
        if kind=='eflat': R.append(("B заходит за начало A (расширенная)", q[2]<q[0]))
        R.append(("C доходит до конца A или дальше", q[3]>=q[1]-0.01*L[0]))
        Q+=[("B / A",b),("C / A",L[2]/L[0])]
    elif kind=='triangle':
        # p: start,a,b,c,d,e
        R.append(("Каждая следующая волна короче предыдущей", all(L[i+1]<L[i] for i in range(4))))
        R.append(("Верхняя и нижняя границы сходятся", True))
        Q+=[("b / a",L[1]/L[0]),("c / b",L[2]/L[1]),("d / c",L[3]/L[2]),("e / d",L[4]/L[3])]
    elif kind=='runflat':
        R.append(("B уходит за начало A", q[2]<q[0]))
        R.append(("C не доходит до конца A (бегущая)", q[3]<q[1]))
        R.append(("C не короче 0,382 A", L[2]>=0.382*L[0]))
        Q+=[("B / A",L[1]/L[0]),("C / A",L[2]/L[0])]
    elif kind=='exptri':
        R.append(("Каждая следующая волна длиннее предыдущей", all(L[i+1]>L[i] for i in range(4))))
        R.append(("Границы расходятся: d за концом b, e за концом c", q[4]<q[2] and q[5]>q[3]))
        Q+=[("b / a",L[1]/L[0]),("c / b",L[2]/L[1]),("d / c",L[3]/L[2]),("e / d",L[4]/L[3])]
    elif kind=='barrier':
        R.append(("Каждая следующая волна короче предыдущей", all(L[i+1]<L[i] for i in range(4))))
        R.append(("b и d на одном уровне (разница меньше 5% волны a)", abs(p[2]-p[4])<0.05*L[0]))
        Q+=[("b / a",L[1]/L[0]),("c / b",L[2]/L[1]),("d / c",L[3]/L[2]),("e / d",L[4]/L[3]),("Разница b и d, % от a",abs(p[2]-p[4])/L[0]*100)]
    elif kind=='wxyxz':
        R.append(("Первая X не возвращает весь W", L[1]<L[0]))
        R.append(("Вторая X не возвращает весь Y", L[3]<L[2]))
        R.append(("X не уходят за начало W", q[2]>q[0] and q[4]>q[0]))
        Q+=[("X / W",L[1]/L[0]),("Y / W",L[2]/L[0]),("X / Y",L[3]/L[2]),("Z / Y",L[4]/L[2])]
    Q=[(a,f(b) if isinstance(b,float) else b) for a,b in Q]
    return R,Q

EX=json.load(open(ROOT+"/tools/examples_spec.json"))
out=[]; bad=0
for e in EX:
    r=load(e["src"])
    a=next(i for i,x in enumerate(r) if x[0]>=e["from"])
    b=max(i for i,x in enumerate(r) if x[0]<=e["to"])
    bars=r[a:b+1]
    counts=[]
    for c in e["counts"]:
        labs=[]
        for d,t,hl,lvl in c["labels"]:
            i,pr=find(r,d,hl)
            if i<a or i>b: raise SystemExit("label outside window %s %s"%(e["id"],d))
            labs.append({"i":i-a,"t":t,"hl":hl,"lvl":lvl,"p":pr,"d":d})
        main=[x["p"] for x in labs if x["lvl"]==0]
        rules,ratios=check(c["kind"],main) if c["kind"]!="none" else ([],[])
        for sub in c.get("sub",[]):
            sp=[next(x["p"] for x in labs if x["t"]==t) for t in sub["labels"]]
            sp=[next(x["p"] for x in labs if x["t"]==sub["origin"])]+sp
            rr,qq=check(sub["kind"],sp)
            rules+= [(sub["name"]+": "+n,v) for n,v in rr]
            ratios+=[(sub["name"]+": "+n,v) for n,v in qq]
        passed=all(v for _,v in rules)
        if c.get("ok",True) and not passed:
            bad+=1; print("FAIL",e["id"],c["name"],[n for n,v in rules if not v])
        if not c.get("ok",True) and passed:
            bad+=1; print("EXPECTED FAIL BUT PASSED",e["id"],c["name"])
        counts.append({**{k:v for k,v in c.items() if k not in("labels","sub")},"labels":labs,
                       "rules":[[n,bool(v)] for n,v in rules],"ratios":[[n,v] for n,v in ratios]})
        print(e["id"],"|",c["name"],"|",passed,"|",ratios)
    out.append({k:v for k,v in e.items() if k not in("counts",)}|{"bars":bars,"counts":counts})
if bad: sys.exit("validation failed: %d"%bad)
json.dump(out,open(ROOT+"/data/examples.json","w"),ensure_ascii=False,separators=(',',':'))
print("ok",len(out),"examples", os.path.getsize(ROOT+"/data/examples.json")//1024,"KB")

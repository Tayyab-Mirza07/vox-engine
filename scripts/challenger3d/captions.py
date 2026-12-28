"""after build-timings: line 6 has two short sentences that the pause matcher merged; set its words from the measured pauses"""
import json
p='src/challenger/timings.json'; d=json.load(open(p)); L=d['lines'][6]; b=L['start']; ws=[w for s in L['sentences'] for w in s['words']]
G=[(2,.16,.81),(4,1.04,2.27),(5,2.49,3.96),(6,4.17,5.72)]; i=0
for n,a,e in G:
    q=ws[i:i+n]; t=sum(len(w['w'])+1.5 for w in q); x=b+a
    for w in q: dx=(e-a)*(len(w['w'])+1.5)/t; w['start'],w['end']=round(x,3),round(x+dx,3); x+=dx
    i+=n
assert i==len(ws)
for s in L['sentences']:
    s['words'].sort(key=lambda w:w['start'])
    for k,v in (('start',s['words'][0]['start']),('end',s['words'][-1]['end'])):
        if k in s: s[k]=v
json.dump(d,open(p,'w'),indent=1,ensure_ascii=False)

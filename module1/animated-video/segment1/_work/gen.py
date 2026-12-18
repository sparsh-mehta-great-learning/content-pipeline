import yaml, textwrap, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from cues import S
P=os.path.join(HERE,'..','segment1.yaml')
d=yaml.safe_load(open(P,encoding='utf-8'))
for i,s in enumerate(d['slides'],1):
    cs=S[i]
    s['narration']=' '.join(t for t,b in cs)
    s['cues']=[{'text':t,'beat':b} for t,b in cs]
class Dm(yaml.SafeDumper): pass
def strrep(dumper,v):
    if len(v)>90 and '\n' not in v:
        v='\n'.join(textwrap.wrap(v,96,break_on_hyphens=False))+'\n'
        return dumper.represent_scalar('tag:yaml.org,2002:str',v,style='>')
    return dumper.represent_scalar('tag:yaml.org,2002:str',v)
Dm.add_representer(str,strrep)
open(P,'w',encoding='utf-8').write(yaml.dump(d,Dumper=Dm,allow_unicode=True,sort_keys=False,width=200))

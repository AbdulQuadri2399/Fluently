# Adds any *.meta.ts not yet in lib/design-system/registry.ts (keeps the hand-ordered list, appends new ones).
import re,subprocess,sys
reg='lib/design-system/registry.ts'
s=open(reg).read()
files=subprocess.check_output(['bash','-c','find components -name "*.meta.ts" | sort']).decode().split()
for f in files:
    mod='@/'+f[:-3]
    if mod in s: continue
    name=re.search(r'export const (\w+Meta)',open(f).read()).group(1)
    s=s.replace('import type { ComponentMeta } from "./schema";',f'import {{ {name} }} from "{mod}";\nimport type {{ ComponentMeta }} from "./schema";')
    s=s.replace('\n];\n',f'\n  {name},\n];\n',1)
    print('registered',name)
open(reg,'w').write(s)

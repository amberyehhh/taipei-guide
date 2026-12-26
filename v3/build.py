# 行程資料、問路句和通知程式直接取自根目錄的 index.html，兩版才不會各改各的
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=open('../index.html',encoding='utf-8').read()
def cut(a,b,inc=False):
    i=L.index(a); j=L.index(b,i); return L[i:j+(len(b) if inc else 0)]
live=cut('    const JOURNEY_DATA = {','    // App State')+cut('    const PICKUP = {','    // Initialize app state')+cut('    const HAPTIC = ','    // 重播動畫')
net=cut('    const ntfyTransport = {','    let transport = ')
js=open('app.js',encoding='utf-8').read().replace('/*LIVE*/',live).replace('/*NET*/',net)
h=open('page.html',encoding='utf-8').read().replace('/*BEARS*/',open('bears.json').read()).replace('/*JS*/',js)
open('index.html','w',encoding='utf-8').write(h); print(len(h)//1024,'KB')

const theme = document.querySelector('#theme')
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark)
  theme.setAttribute('aria-pressed', dark)
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
}
try { applyTheme(localStorage.portfolioTheme === 'dark') } catch {}
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark')
  applyTheme(dark)
  try { localStorage.portfolioTheme = dark ? 'dark' : 'light' } catch {}
}

const links = [...document.querySelectorAll('nav a[href^="#"]')]
const sections = links.map(link => document.querySelector(link.hash))
const header = document.querySelector('header')
function updateNavigation() {
  const line = header.offsetHeight + 45
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= line)
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
    current = location.hash === '#activities' && sections[2].getBoundingClientRect().top >= header.offsetHeight - 2 ? 2 : 3
  }
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', updateNavigation, {passive:true})
window.addEventListener('hashchange', updateNavigation)
new ResizeObserver(updateNavigation).observe(document.body)
updateNavigation()

const viewer = document.querySelector('#viewer')
const paging = viewer.querySelector('.paging')
let images, position
function showImage(index) {
  position = (index + images.length) % images.length
  const image = viewer.querySelector('img')
  image.src = images[position].href
  image.alt = images[position].querySelector('img').alt
  paging.hidden = images.length === 1
  paging.querySelector('output').textContent = (position+1)+' / '+images.length
}
for (const shot of document.querySelectorAll('.shot')) {
  shot.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    images = [...shot.parentElement.querySelectorAll('.shot')]
    showImage(images.indexOf(shot))
    viewer.showModal()
  }
}
paging.firstElementChild.onclick = () => showImage(position-1)
paging.lastElementChild.onclick = () => showImage(position+1)
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showImage(position-1)
  if (event.key === 'ArrowRight') showImage(position+1)
}
viewer.onclick = event => { if (event.target === viewer) viewer.close() }

// A small, self-contained in-order traversal example.
const tree = document.querySelector('.tree')
const nodes = [[40,170,26],[20,87,99],[60,253,99],[10,46,176],[30,128,176],[50,212,176],[70,294,176]]
const insert = document.querySelector('#insert')
const walk = document.querySelector('#walk')
const output = tree.querySelector('output')
let step = 0
function plot(active) {
  let lines = '', dots = ''
  nodes.forEach(([value,x,y],i) => {
    if (i) {
      const parent = nodes[Math.floor((i-1)/2)]
      lines += '<line x1="'+parent[1]+'" y1="'+parent[2]+'" x2="'+x+'" y2="'+y+'"/>'
    }
    dots += '<g transform="translate('+x+' '+y+')" class="'+(value===active?'highlight':'')+'"><circle r="19"/><text y="5">'+value+'</text></g>'
  })
  tree.querySelector('svg').innerHTML = lines+dots
}
function resetWalk(){
  step=0
  walk.textContent='Traverse'
}
insert.onclick = () => {
  const adding = nodes.length===7
  if (adding) nodes[9]=[25,92,247]
  else nodes.length=7
  tree.querySelector('svg').setAttribute('viewBox',adding?'0 0 340 275':'0 0 340 205')
  insert.textContent = adding?'Remove 25':'Insert 25'
  output.textContent = adding?'25 goes right of 20 and left of 30.':'Removed 25, a leaf node.'
  resetWalk()
  plot(adding?25:30)
}
walk.onclick = () => {
  const order=[]
  function visit(i){
    if (!nodes[i]) return
    visit(2*i+1)
    order.push(nodes[i][0])
    visit(2*i+2)
  }
  visit(0)
  step=step%order.length+1
  plot(order[step-1])
  output.textContent='In-order: '+order.slice(0,step).join(' → ')
  walk.textContent=step===order.length?'Replay':'Next node'
}
document.querySelector('#restart').onclick=()=>{
  if(nodes.length>7)insert.click()
  resetWalk()
  plot()
  output.textContent='Try adding a node or walking through the tree.'
}
plot()

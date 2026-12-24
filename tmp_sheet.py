from PIL import Image, ImageDraw
import glob
files = sorted(glob.glob('assets/img/work-*.jpg'))
cols, cell = 4, 260
rows = (len(files)+cols-1)//cols
sheet = Image.new('RGB',(cols*cell, rows*(cell+28)),'white')
d = ImageDraw.Draw(sheet)
for i,f in enumerate(files):
    im = Image.open(f).convert('RGB')
    im.thumbnail((cell-8, cell-8))
    x = (i%cols)*cell + (cell-im.width)//2
    y = (i//cols)*(cell+28) + 4
    sheet.paste(im,(x,y))
    d.text(((i%cols)*cell+6,(i//cols)*(cell+28)+cell+4), f.split('\\')[-1], fill='black')
sheet.save('C:/Users/MVVVX/Documents/deepseek-harness/default-workspace/chery_assets/sheet_final.jpg', quality=82)
print(sheet.size)


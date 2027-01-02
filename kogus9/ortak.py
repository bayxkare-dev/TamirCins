"""Karakter ve tarz kalıpları: her bölümün resimler.py dosyası kullanır."""
import json,sys
TARZ="Dark comic book ink illustration, clean bold black outlines, fine cross-hatching, rich painted shading. Every character is a cartoon person with a huge perfectly round smooth white ball head, like a snowman's head, on a slim realistic body. Each face is only two small black vertical oval eyes, thin eyebrows and a tiny line mouth, and nothing else: completely smooth, noseless and earless. All necks and hands are pure white like paper. "
SON=" Dark teal and green palette, thin crimson rim light on one edge, heavy shadows, tense cinematic mood, vertical composition. No text, no letters."
CIHAN="a character with short dark brown hair neatly combed to the side on top of the ball, a small scar through one eyebrow, a worn navy blue work jacket over a grey t-shirt"
RUSTEM="a character with a thick grey moustache drawn on the ball, a dark green knitted skullcap on top of the ball, a brown wool vest over a cream shirt, holding black prayer beads"
OZAN="a young character with messy red hair on top of the ball, two freckle dots on each cheek, a yellow hooded jacket"
ZEKI="a skinny character with a shaved grey stubble scalp on the ball and a mustard yellow sweater"
VEDAT="a character with slick black hair on top of the ball, a sharp light grey suit, a dark tie and a gold ring"
# "!" ile başlayan tarif: karakter yüzü olmayan eşya/mekân sahnesi (yüz kalıbı eklenmez, yoksa fazladan kafa çıkar)
ESYA="Dark comic book ink illustration, clean bold black outlines, fine cross-hatching, rich painted shading. "
def yaz(s,o): json.dump([dict(ad=a,tohum=t,istem=(ESYA+m[1:] if m[0]=="!" else TARZ+m)+SON) for a,t,m in s],open(o,'w'),ensure_ascii=False)

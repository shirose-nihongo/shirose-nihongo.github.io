#!/usr/bin/env python3
"""Bangun prompt Gemini grid 2x2 (z3_01..z3_14) untuk 55 adegan Kaiwa yang belum berilustrasi,
tulis peta-z3.json + docs/render/PROMPT-KAIWA-Z3.md.  Pakai: python3 -I gen_z3.py"""
import json, os
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = {
'c02':'two colleagues at an office desk checking a paper document together, one pointing at it',
'c41':'an employee sitting at a meeting table listening attentively to a manager explaining with a document',
'c43':'a visitor asking a smiling receptionist at a company front desk, receptionist pointing down the hallway',
'h08':'an office worker with a bag and coat leaving the office, saying goodbye to a colleague at the door',
'h14':'a businessman in a suit on a desk phone talking politely to a client, taking notes',
'h16':'a new employee bowing and introducing themselves to a small team in a new office',
'h17':'two businesspeople exchanging business cards with both hands, bowing slightly',
'h21':'a man politely holding the elevator door and gesturing a guest to enter first',
'h65':'a businessperson receiving a business card with both hands and looking at it respectfully',
'h66':'a manager introducing a new coworker to the team in the office',
'h70':'a colleague pointing at a shelf of file binders to show where a document is kept',
'c10':'a doctor in a white coat examining a patient with a stethoscope in a clinic room',
'c47':'a dentist checking a patient lying in a dental chair, dental assistant nearby',
'c46':'a patient asking a hospital information desk staff where the clinic department is, staff pointing',
'c12':'a customer asking a staff member a question in a supermarket aisle, shelves of goods',
'c32':'a shopper asking a supermarket staff member where an item is, staff gesturing to a shelf',
'c15':'a customer buying fresh bread at a Japanese bakery counter, tray of bread',
'c31':'a customer paying at a supermarket cash register in the evening, cashier packing groceries',
'h04':'a shopper paying at a supermarket checkout, cashier scanning items',
'h01':'a customer trying on shoes in a shoe shop, sitting on a bench, staff holding another pair',
'h06':'a shopper in front of a mirror inside a clothing store fitting room curtain open',
'h53':'a customer showing a phone with a cracked screen to a repair shop staff at a counter',
'c17':'two friends chatting and laughing over coffee at a cozy cafe table',
'h82':'two friends at a cafe looking at photos on a smartphone together',
'c20':'a person waiting at a bus stop with a bus approaching, timetable sign without text',
'c49':'two friends riding a city bus together, sitting side by side chatting',
'c48':'a station staff member pointing a passenger toward the right platform in a train station',
'h81':'a traveler asking a station staff member about train times at a ticket window',
'h22':'a young person standing up to offer their seat to an elderly passenger on a train',
'h28':'a passenger on a train gently reminded by another passenger to stop phone call, quiet carriage',
'h80':'a passenger politely asking another to move a bag from the train seat so they can sit',
'c22':'a person relaxing on a park bench under trees reading, peaceful afternoon',
'c53':'two people admiring cherry blossoms in full bloom in a park, taking in the view',
'c28':'a person borrowing a book at a library counter, librarian scanning it',
'h55':'a person getting a library card made at the library counter with a staff member',
'c29':'a Japanese language classroom with a teacher at the whiteboard and several adult students listening',
'h24':'a hotel guest asking a receptionist about facilities at the front desk, brochure in hand',
'h71':'a hotel receptionist handing a room key to a guest at the lobby counter',
'h25':'a passenger getting into a taxi, driver opening the door, city street',
'h26':'a passerby pointing down the street to show a tourist the way to a shop',
'h49':'a kind person handing a cold bottle of drink to a hot, tired person on a sunny street',
'h50':'two people sharing one umbrella walking on a rainy street',
'h68':'a person lending an umbrella to a neighbor at the entrance, then returning it with thanks',
'h39':'people sheltering under a desk and a table during an earthquake in a room, objects shaking',
'h75':'a bystander helping a person who has fallen off a bicycle, bicycle lying on the road',
'h40':'a person receiving a party invitation card from a friend, both smiling',
'h41':'a person giving a wrapped birthday present to a friend, birthday cake on the table',
'h42':'a person presenting a bouquet of flowers to a smiling friend',
'h45':'a friend inviting another to go see a movie, holding two tickets, outside a cinema',
'h46':'a person politely declining an invitation from a friend, apologetic gesture, cafe table',
'h31':'a person at home on a landline or smartphone calling to make an appointment, calendar on wall',
'h67':'a resident reading a notice on an apartment building bulletin board in the entrance',
'h72':'a customer at a post office counter choosing a shipping method for a parcel with a staff member',
'h73':'a customer filling in a transfer form at a bank counter, bank clerk assisting',
'h74':'a customer in a salon chair getting hair cut by a hairdresser, mirror in front',
}
G = [['c02','c41','h16','h66'],['h14','h17','h65','h21'],['c43','h08','h70','c46'],
 ['c10','c47','h53','h06'],['c12','c32','c15','c31'],['h04','h01','h24','h71'],
 ['c20','c49','h25','h26'],['c48','h81','h22','h80'],['h28','c22','c53','h49'],
 ['c28','h55','c29','h74'],['h50','h68','h39','h75'],['h40','h41','h42','h45'],
 ['h46','h31','h67','h72'],['h73','c17','h82']]
assert sorted(sum(G,[])) == sorted(D), set(D)^set(sum(G,[]))
S = json.load(open(os.path.join(root,'data/kaiwa/kaiwa.json'),encoding='utf-8'))['scenes']
J = {s['id']:s for s in S}
pos = ['tl','tr','bl','br']; label = ['top-left','top-right','bottom-left','bottom-right']
HEAD = ("One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, "
 "separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.\n"
 "Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, "
 "warm natural colors, light cream/white backgrounds, friendly Japanese adults with natural proportions and calm natural expressions. "
 "Same art style and color palette in all four cells. No text, no letters, no speech bubbles, no captions, no readable signs, no watermark.")
peta = {}; md = ['# Prompt Gemini · Kaiwa grid 2x2 (z3_01 … z3_14) — 55 adegan belum berilustrasi\n',
 'Tempel **satu blok** ke Gemini → 1 gambar berisi 4 panel. Simpan `z3_01.png` … `z3_14.png` di satu folder. Kalau ada teks di gambar / panel bukan 4 sama besar → render ulang.',
 'Lalu: `python3 -I tools/kaiwa-ilustrasi/pasang_z3.py FOLDER_GRID` (memotong, menyimpan webp, menggabung ke `data/kaiwa/ilustrasi.json`).\n']
for gi, g in enumerate(G, 1):
    n = f'z3_{gi:02d}'
    md.append(f'## {n} · isi: ' + ', '.join(g) + '\n\n```\n' + HEAD)
    for i, sid in enumerate(g):
        md.append(f'{label[i]}: {D[sid]}')
        peta[f'{n}_{pos[i]}'] = {'kaiwa': [sid]}
    md.append('```\n')
    md.append('Dialog (cek kecocokan): ' + ' | '.join(f'**{label[i]} {sid}** {J[sid]["judul"]}' for i, sid in enumerate(g)) + '\n')
json.dump(peta, open(os.path.join(root,'tools/kaiwa-ilustrasi/peta-z3.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=0)
open(os.path.join(root,'docs/render/PROMPT-KAIWA-Z3.md'),'w',encoding='utf-8').write('\n'.join(md))
print(len(G),'grid',len(peta),'panel')

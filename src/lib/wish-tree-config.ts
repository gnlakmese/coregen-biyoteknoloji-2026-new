export const WISH_OPEN = '2026-12-27T17:00:00Z';
export const WISH_START = '2026-12-11T21:00:00Z';
export const WISH_URL = 'https://coregenbiyoteknoloji.com/yeni-yil';
export const WISH_STORAGE = 'coregen-wish-2027';
export const ornaments = [
 ['DNA çift sarmalı','DNA double helix'],['Mikroskop','Microscope'],['Erlen','Erlenmeyer flask'],['Beher','Beaker'],['Mikropipet','Micropipette'],['Deney tüpü','Test tube'],['Petri kabı','Petri dish'],['PCR tüpü','PCR tube'],['qPCR cihazı','qPCR instrument'],['NGS sekanslama cihazı','NGS sequencer'],['Santrifüj','Centrifuge'],['Kromozom','Chromosome'],['Hücre','Cell'],['Mitokondri','Mitochondrion'],['Antikor','Antibody'],['Protein','Protein'],['CRISPR-Cas9','CRISPR-Cas9'],['Plazmit','Plasmid'],['Jel elektroforez sistemi','Gel electrophoresis'],['Biyoinformatik bilgisayarı','Bioinformatics computer'],['Laboratuvar önlüğü','Lab coat'],['Molekül modeli','Molecule model'],['Bilim yıldızı','Science star'],['Yeni yıl hediye kutusu','Gift box']
] as const;
export const ornamentImage = (n:number) => `/images/wish-tree/ornament-${n}.svg`;
export const sources = ['instagram','instagram-story','whatsapp','linkedin','x','facebook','telegram','email','qr','organic'] as const;
export type WishOrnament = { id:string; ornament:number };
export type WishPublic = WishOrnament & {name:string|null; wish:string};
export type WishStatus = {enabled?:boolean;active:boolean; popup:boolean; banner:boolean; menu:boolean; opensAt:string; startsAt:string; serverNow:number; opened:boolean; total:number; ornaments:WishOrnament[]; wishes:WishPublic[]; more:boolean; nextOffset:number; featured:WishOrnament|null};

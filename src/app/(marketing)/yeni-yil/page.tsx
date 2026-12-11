import type {Metadata} from 'next';
import WishTree from '@/components/campaign/wish-tree';
const url='https://coregenbiyoteknoloji.com/yeni-yil';
const title='CoreGen Bilim ve Dilek Ağacı 2027';
const description='Bilimsel süsünü seç, yeni yıl dileğini yaz ve CoreGen’in yılbaşı ağacının bir parçası ol!';
const image='https://coregenbiyoteknoloji.com/images/wish-tree/og.jpg';
export const metadata:Metadata={title,description,alternates:{canonical:url},openGraph:{title,description,url,images:[{url:image,width:1200,height:630}],type:'website'},twitter:{card:'summary_large_image',title,description,images:[image]}};
export default function Page(){return <WishTree/>;}

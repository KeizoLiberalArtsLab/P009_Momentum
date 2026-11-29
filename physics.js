export function collide(m1,m2,u1,u2,e=1){
 if(![m1,m2,u1,u2,e].every(Number.isFinite)||m1<=0||m2<=0||e<0||e>1)throw Error('パラメータが範囲外です');
 const total=m1*u1+m2*u2,v1=(total-m2*e*(u1-u2))/(m1+m2),v2=(total+m1*e*(u1-u2))/(m1+m2);
 return{v1,v2,before:[m1*u1,m2*u2],after:[m1*v1,m2*v2],total};
}

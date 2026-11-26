import React, { createContext, useContext, useState } from 'react';
const Context=createContext(null);
export const useData=()=>useContext(Context);
export const providers=[
 {id:'preview-1',name:'Ana Martins',category:'Eletricista',city:'Goiânia',state:'GO',description:'Instalações e manutenção elétrica residencial. Conte comigo para cuidar do seu próximo projeto.',serviceModes:['No endereço do cliente'],regions:'Centro e bairros próximos',phone:'5562999990000',status:'published'},
 {id:'preview-2',name:'Carlos Ribeiro',category:'Pintor',city:'Goiânia',state:'GO',description:'Pintura e acabamento com atenção aos detalhes.',serviceModes:['No endereço do cliente'],phone:'5562999990000',status:'published'}
];
export function PreviewData({children}) {
 const [favorites,setFavorites]=useState([providers[0]]);
 const [draft,setDraft]=useState(null);
 const noop=async()=>{};
 const data={session:{id:'preview',name:'Rogério Torres',email:'rogerio@exemplo.com'},onboarding:'complete',categories:['Eletricista','Encanador','Pintor','Jardineiro'],profile:null,providerDraft:draft,
 favorites,favoriteIds:favorites.map(p=>p.id),refreshing:false,revision:0,loadError:'',
 preferences:{read:async()=>({}),write:noop,clear:noop},refreshData:noop,
 searchProviders:async(filters)=>providers.filter(p=>(!filters.search||p.name.toLowerCase().includes(filters.search.toLowerCase()))&&(!filters.selectedCategory||p.category===filters.selectedCategory)),
 getProvider:async(id)=>providers.find(p=>p.id===id),toggleFavorite:async(id)=>setFavorites(old=>old.some(p=>p.id===id)?old.filter(p=>p.id!==id):[...old,providers.find(p=>p.id===id)]),
 beginProvider:async()=>setDraft({}),saveProviderDraft:async(form)=>setDraft(form),saveProfile:noop,deleteProfile:noop,completeOnboarding:noop,
 signIn:noop,signUp:noop,verifyEmail:noop,resendCode:noop,recoverPassword:noop,verifyRecovery:noop,updatePassword:noop,signOut:noop,googleAvailable:false};
 return <Context.Provider value={data}>{children}</Context.Provider>;
}

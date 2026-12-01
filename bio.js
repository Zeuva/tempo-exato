// Tempo Exato — biometria (digital / rosto / Windows Hello) para abrir o controle,
// do mesmo jeito do Zeuvastec Finance: a biometria fica só neste aparelho.
(function(){
  const K='te_bio_id';
  const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
  const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u)));
  const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const B={disponivel:false};
  B.ativa=()=>{try{return !!localStorage.getItem(K);}catch(e){return false;}};
  B.checar=async()=>{
    try{B.disponivel=!!(window.PublicKeyCredential&&navigator.credentials&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());}
    catch(e){B.disponivel=false;}
    return B.disponivel;
  };
  B.ativar=async()=>{
    const c=await navigator.credentials.create({publicKey:{
      challenge:rnd(32),
      rp:{name:'Tempo Exato'},
      user:{id:rnd(16),name:'tempo-exato',displayName:'Tempo Exato'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
      authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},
      timeout:60000}});
    localStorage.setItem(K,b64(c.rawId));
  };
  B.desativar=()=>{try{localStorage.removeItem(K);}catch(e){}};
  B.verificar=async()=>{
    await navigator.credentials.get({publicKey:{
      challenge:rnd(32),
      allowCredentials:[{type:'public-key',id:unb64(localStorage.getItem(K))}],
      userVerification:'required',timeout:60000}});
    return true;
  };
  window.BIO=B;
})();

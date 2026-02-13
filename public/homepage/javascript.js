let user;
window.addEventListener('load', function() {
    console.log('All assets are loaded');
    const request = new XMLHttpRequest();
    request.open('POST', '/isLoggedIn');
    request.onload = function() {
        if (request.status != 200) {
          console.log(`Error ${request.status}: ${request.statusText}`);
        } else { 
            console.log(request.response);
            res=JSON.parse(request.response);
            user=res.user;
            console.log(`Done, got ${res} bytes`); 
            guest_user_ele=document.getElementsByClassName("guest_user");
            user_detail_ele=document.getElementsByClassName("user_detail");
            console.log(guest_user_ele, user_detail_ele);
            document.getElementById("user_name").innerHTML= user ? user.firstname : "username" ;
            for (let i = 0; i < guest_user_ele.length; i++) {
                guest_user_ele[i].style.display = res.message ? "none" : "flex";
            }
            for (let i = 0; i < user_detail_ele.length; i++) {
                user_detail_ele[i].style.display = res.message ? "flex" : "none";
            }
        }
      };
    request.send();
})

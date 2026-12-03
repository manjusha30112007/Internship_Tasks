/*const title=document.querySelector('#title')
const message=document.querySelector('.message')
const para=document.querySelector("p")
title.textContent="Manjusha";
const box=document.getElementById("mybox");
box.innerHTML=("<p>My Box Content</p>")

const button=document.getElementById("mybutton");
button.addEventListener("click",function(){
    alert("Button Clicked")
})
const highlight=document.getElementById("Highlight"); */

let c=75;
const button=document.getElementById("Increase");
button.addEventListener("click",function(){
    c++;
    document.getElementById("c1").textContent=c;
    document.getElementById("c2").textContent=c;
    document.getElementById("c3").textContent=c;
    document.getElementById("c4").textContent=c;
    document.getElementById("c5").textContent=c;
})

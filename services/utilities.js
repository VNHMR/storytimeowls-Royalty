
 const getCurrentDate=()=>{

    var date = new Date().getDate();
    var month = new Date().getMonth() + 1;
    var year = new Date().getFullYear();

    return year + '-' + month + '-' + date; //format: dd-mm-yyyy;
}
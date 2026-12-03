function calculateBudget(transport, accomodation, food, activities){
    return transport + accomodation + food + activities;
}

document.getElementById("calculateBtn").addEventListener("click", function() {
   
    let transport = Number(document.getElementById("transportCost").value);
    let accommodation = Number(document.getElementById("accommodationCost").value);
    let food = Number(document.getElementById("foodCost").value);
    let activities = Number(document.getElementById("activityCost").value);
   
    let total = calculateBudget(transport, accommodation, food, activities);
   
    document.getElementById("totalBudget").textContent = "Total Budget: €" + total.toFixed(2);
})

function saveTrip(form) {
    const formData = new FormData(form);
   
    const totalBudget = calculateBudget(
        Number(document.getElementById("transportCost").value),
        Number(document.getElementById("accommodationCost").value),
        Number(document.getElementById("foodCost").value),
        Number(document.getElementById("activityCost").value),
    );
   
    const trip = {
        id: Date.now(),
        destination: formData.get("destination").trim(),
        departure: formData.get("departure"),
        returnDate: formData.get("returnDate"),
        travellers: Number(formData.get("travellers")),
        accommodation: formData.get("accommodation"),
        transport: formData.get("transport"),
        activities: formData.getAll("activities"),
        notes: formData.get("notes").trim(),
        totalBudget: totalBudget  
    };
   
    const trips = JSON.parse(localStorage.getItem("tripmateTrips") || "[]");
    trips.push(trip);
    localStorage.setItem("tripmateTrips", JSON.stringify(trips));  
}

$(document).ready(function(){
    $("#tripForm").validate({
        rules:{
            destination:{
                required: true,
                minlength: 2,
                normalizer: function (value){
                    return value.trim();
                }
            },
            departure: {required: true},
            returnDate: {required: true},
            travellers: {required: true, min: 1, digits: true},
            accommodation: {required: true},
            transport: {required: true},
            notes: {maxlength: 500}
        },
       
        submitHandler: function(form) {
            try{
                saveTrip(form);
            } catch(error) {
                alert("Could not save the trip in this browser.");
                return false;
            }
           
            form.reset();
            document.getElementById("totalBudget").textContent = "Total Budget: €0.00";
           
            alert("Trip saved!");
            return false;
        }
    });
});
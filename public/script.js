document.getElementById('userForm').addEventListener('submit', function(event) {
    event.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    fetch('/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    })
    .then(response => response.text())
    .then(data => {
        alert(data);
        this.reset();
    })
    .catch(error => console.error('Error:', error));
});


document.getElementById('addTrainerBtn').addEventListener('click', function() {
    document.getElementById('formContainer').style.display = 'block';
    document.getElementById('trainersList').style.display = 'none'; // Hide trainers list
    document.getElementById('removeTrainerContainer').style.display = 'none'; // Hide remove trainer form
});

document.getElementById('viewTrainersBtn').addEventListener('click', function() {
    fetch('/trainers')
        .then(response => response.json())
        .then(data => {
            const trainersList = document.getElementById('trainers');
            trainersList.innerHTML = ''; // Clear previous list
            data.forEach(trainer => {
                const li = document.createElement('li');
                li.textContent = `ID: ${trainer.id} - Name: ${trainer.name} - Email: ${trainer.email} - Address: ${trainer.address} - Subject: ${trainer.subject}`;
                trainersList.appendChild(li);
            });
            document.getElementById('trainersList').style.display = 'block'; // Show trainers list
            document.getElementById('formContainer').style.display = 'none'; // Hide form
            document.getElementById('removeTrainerContainer').style.display = 'none'; // Hide remove trainer form

        })
        .catch(error => console.error('Error fetching trainers:', error));
});


document.getElementById('removeTrainerBtn').addEventListener('click', function() {
    document.getElementById('removeTrainerContainer').style.display = 'block';
    document.getElementById('formContainer').style.display = 'none'; // Hide form
    document.getElementById('trainersList').style.display = 'none'; // Hide trainers list
});

document.getElementById('removeTrainerForm').addEventListener('submit', function(event) {
    event.preventDefault();
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    fetch('/remove-trainer', {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.text();
    })
    .then(data => {
        alert(data);
        this.reset();
    })
    .catch(error => console.error('Error removing trainer:', error));
});


document.getElementById('searchTrainerBtn').addEventListener('click', function() {
    document.getElementById('searchTrainerContainer').style.display = 'block';
    document.getElementById('formContainer').style.display = 'none'; // Hide form
    document.getElementById('trainersList').style.display = 'none'; // Hide trainers list
    document.getElementById('removeTrainerContainer').style.display = 'none'; // Hide remove trainer form
});

document.getElementById('searchTrainerForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the default form submission
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    fetch(`/search-trainer?id=${data.id}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Trainer not found');
            }
            return response.json();
        })
        .then(trainer => {
            const searchResult = document.getElementById('searchResult');
            searchResult.innerHTML = `ID: ${trainer.id} - Name: ${trainer.name} - Email: ${trainer.email} - Address: ${trainer.address} - Subject: ${trainer.subject}`;
        })
        .catch(error => {
            const searchResult = document.getElementById('searchResult');
            searchResult.innerHTML = error.message; // Display error message
        });
});

document.getElementById('getTrainersBySubjectBtn').addEventListener('click', function() {
    document.getElementById('getTrainersBySubjectContainer').style.display = 'block';
    document.getElementById('formContainer').style.display = 'none'; // Hide form
    document.getElementById('trainersList').style.display = 'none'; // Hide trainers list
    document.getElementById('removeTrainerContainer').style.display = 'none'; // Hide remove trainer form
    document.getElementById('searchTrainerContainer').style.display = 'none'; // Hide search trainer form
});
document.getElementById('getTrainersBySubjectForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the default form submission
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    fetch(`/trainer/${data.subject}/topic`)
        .then(response => {
            if (!response.ok) {
                throw new Error('No trainers found for this subject');
            }
            return response.json();
        })
        .then(trainers => {
            const subjectResult = document.getElementById('subjectResult');
            subjectResult.innerHTML = ''; // Clear previous results
            trainers.forEach(trainer => {
                const li = document.createElement('li');
                li.textContent = `ID: ${trainer.id} - Name: ${trainer.name} - Email: ${trainer.email} - Address: ${trainer.address} - Subject: ${trainer.subject}`;
                subjectResult.appendChild(li);
            });
        })
        .catch(error => {
            const subjectResult = document.getElementById('subjectResult');
            subjectResult.innerHTML = error.message; // Display error message
        });
});


document.getElementById('addSubjectBtn').addEventListener('click', function() {
    document.getElementById('subjectFormContainer').style.display = 'block';
    document.getElementById('formContainer').style.display = 'none'; // Hide trainer form
    document.getElementById('trainersList').style.display = 'none'; // Hide trainers list
    document.getElementById('removeTrainerContainer').style.display = 'none'; // Hide remove trainer form
    document.getElementById('searchTrainerContainer').style.display = 'none'; // Hide search trainer form
    document.getElementById('getTrainersBySubjectContainer').style.display = 'none'; // Hide get trainers by subject form
});

document.getElementById('subjectForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent the default form submission
    const formData = new FormData(this);
    const data = Object.fromEntries(formData.entries());

    fetch('/subject', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to add subject');
        }
        return response.text();
    })
    .then(data => {
        alert(data); // Show success message
        this.reset(); // Reset the form after submission
    })
    .catch(error => console.error('Error adding subject:', error));
});

document.getElementById('subjectsWithTrainersBtn').addEventListener('click', function() {
    fetch('/subject/trainers')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch subjects with trainers');
            }
            return response.json();
        })
        .then(subjectsWithTrainers => {
            const subjectsList = document.getElementById('subjectsWithTrainers');
            subjectsList.innerHTML = ''; // Clear previous results
            
            subjectsWithTrainers.forEach(subject => {
                const li = document.createElement('li');
                const trainersNames = subject.trainers.map(trainer => trainer.name).join(', ');
                li.textContent = `Subject ID: ${subject.id} - Name: ${subject.name} - Trainers: ${trainersNames || 'None'}`;
                subjectsList.appendChild(li);
            });
            
            // Show subjects with trainers container and hide others
            document.getElementById('subjectsWithTrainersContainer').style.display = 'block';
            document.getElementById('formContainer').style.display = 'none';
            document.getElementById('trainersList').style.display = 'none';
            document.getElementById('removeTrainerContainer').style.display = 'none';
            document.getElementById('searchTrainerContainer').style.display = 'none';
            document.getElementById('getTrainersBySubjectContainer').style.display = 'none';
            document.getElementById('subjectFormContainer').style.display = 'none';
            document.getElementById('viewSubjectsContainer').style.display = 'none';
        })
        .catch(error => {
            console.error('Error fetching subjects with trainers:', error);
            alert('Failed to fetch subjects with trainers: ' + error.message);
        });
});



document.getElementById('viewSubjectsBtn').addEventListener('click', function() {
    fetch('/subject')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch subjects');
            }
            return response.json();
        })
        .then(subjects => {
            const subjectsList = document.getElementById('subjects');
            subjectsList.innerHTML = ''; // Clear previous results
            subjects.forEach(subject => {
                const li = document.createElement('li');
                li.textContent = `ID: ${subject.id} - Name: ${subject.name}`;
                subjectsList.appendChild(li);
            });
            document.getElementById('viewSubjectsContainer').style.display = 'block'; // Show subjects list
            // Hide other containers
            document.getElementById('formContainer').style.display = 'none';
            document.getElementById('trainersList').style.display = 'none';
            document.getElementById('removeTrainerContainer').style.display = 'none';
            document.getElementById('searchTrainerContainer').style.display = 'none';
            document.getElementById('getTrainersBySubjectContainer').style.display = 'none';
            document.getElementById('subjectFormContainer').style.display = 'none';
            document.getElementById('subjectsWithTrainersContainer').style.display = 'none';
        })
        .catch(error => {
            const subjectsList = document.getElementById('subjects');
            subjectsList.innerHTML = error.message; // Display error message
        });
});

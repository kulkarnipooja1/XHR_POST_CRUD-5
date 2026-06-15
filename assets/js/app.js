const cl = console.log;
const spinner = document.getElementById('spinner');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');

const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
    });
}


function createPostTableRows(arr) {
    const postContainer = document.getElementById('postContainer');

    let result = '';

    arr.forEach(post => {
        result += `
        <tr id="${post.id}">
            <td>${post.id}</td>
            <td title="${post.title}">${post.title}</td>
            <td>${post.body}</td>
            <td>${post.userId}</td>
            <td>
                <button onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">
                    Edit
                </button>

                <button onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">
                    Remove
                </button>
            </td>
        </tr>`;
    });

    postContainer.innerHTML = result;
}


function fetchPosts() {
    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();
    xhr.open('GET', POST_URL, true);
    xhr.send();

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let data = JSON.parse(xhr.response);
            createPostTableRows(data.reverse());
        } else {
            snackbar('Something went wrong', 'error');
        }
        spinner.classList.add('d-none');
    };

    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Network Error', 'error');
    };
}

fetchPosts();

function onPostSubmit(e) {
    e.preventDefault();

    let POST_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    let xhr = new XMLHttpRequest();
    xhr.open('POST', POST_URL);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(JSON.stringify(POST_OBJ));

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            let row = document.createElement('tr');
            row.id = res.id;

            row.innerHTML = `
                <td>${res.id}</td>
                <td title="${POST_OBJ.title}">${POST_OBJ.title}</td>
                <td>${POST_OBJ.body}</td>
                <td>${POST_OBJ.userId}</td>
                <td>
                    <button onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>
                </td>
            `;

            document.getElementById('postContainer').prepend(row);

            postForm.reset();
            snackbar('Post Added Successfully', 'success');
        }
    };
}


function onEdit(ele) {
    let EDIT_ID = ele.closest('tr').id;
    localStorage.setItem('EDIT_ID', EDIT_ID);

    let EDIT_URL = `${POST_URL}/${EDIT_ID}`;

    let xhr = new XMLHttpRequest();
    xhr.open('GET', EDIT_URL);
    xhr.send();

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);

            titleControl.value = res.title;
            bodyControl.value = res.body;
            userIdControl.value = res.userId;

            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');
        }
    };
}

function onPostUpdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    let UPDATE_URL = `${POST_URL}/${UPDATE_ID}`;

    let UPDATE_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH', UPDATE_URL);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(JSON.stringify(UPDATE_OBJ));

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let row = document.getElementById(UPDATE_ID);

            row.children[1].innerText = UPDATE_OBJ.title;
            row.children[2].innerText = UPDATE_OBJ.body;
            row.children[3].innerText = UPDATE_OBJ.userId;

            postForm.reset();

            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');

            snackbar('Post Updated Successfully', 'success');
        } else {
            snackbar('Something went wrong', 'error');
        }
        spinner.classList.add('d-none');
    };
}


function onRemove(ele) {

    let REMOVE_ID = ele.closest('tr').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this post?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    }).then(result => {

        if (result.isConfirmed) {

            spinner.classList.remove('d-none');

            let REMOVE_URL = `${POST_URL}/${REMOVE_ID}`;

            let xhr = new XMLHttpRequest();
            xhr.open('DELETE', REMOVE_URL);
            xhr.send();

            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {

                    ele.closest('tr').remove();
                    snackbar('Post Removed Successfully', 'success');

                } else {
                    snackbar('Something went wrong', 'error');
                }
                spinner.classList.add('d-none');
            };

            xhr.onerror = function () {
                spinner.classList.add('d-none');
                snackbar('Network Error', 'error');
            };
        }
    });
}

postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onPostUpdate);
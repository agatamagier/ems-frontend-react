import React, { useState, useEffect } from 'react'
import { createEmployee, getEmployeeById, updateEmployee, deleteEmployee } from '../services/EmployeeService'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'

const EmployeeComponent = () => {
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')

    const [error, setError] = useState<Record<string, string>>(
        {
            firstName: '',
            lastName: '',
            email: ''
        }
    )
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()

    useEffect(() => {
        if (id) {
            getEmployeeById(id).then((response) => {
                setFirstName(response.firstName)
                setLastName(response.lastName)
                setEmail(response.email)
            })
        }
    }, [id])

    const saveOrUpdateEmployee = (e: React.FormEvent<HTMLButtonElement>) => {
        e.preventDefault()
        const employee = { firstName, lastName, email }
        console.log(employee)
        if (!validateForm()) {
            return
        }

        if (id) {
            updateEmployee(id, employee)
                .then((response) => {
                    console.log('Employee updated successfully:', response)
                    navigate('/employees', { state: { message: 'Employee updated successfully' } })
                })
                .catch((error) => {
                    handleApiError(error)
                    console.error('Error updating employee:', error)
                })
        } else {

            createEmployee(employee).then((response) => {
                console.log('Employee created successfully:', response)
                navigate('/employees', { state: { message: 'Employee hired successfully' } })
            }).catch((error) => { 
                handleApiError(error)
                console.error('Error creating employee:', error)
            })
        }
    }
function handleApiError(error: unknown) {
    if (axios.isAxiosError(error) && error.response?.status === 409) {
        setError(prevErrors => ({
            ...prevErrors,
            email: 'Pracownik z takim adresem e-mail już istnieje w bazie.'
        }));
    } else {
        console.error('Błąd zapisu:', error);
    }
}

    function validateForm() {
        let isValid = true
        // Start from empty messages so errors from the previous attempt are cleared
        const errorsCopy = { firstName: '', lastName: '', email: '' }
        if (!firstName.trim()) {
            errorsCopy.firstName = 'First name is required'
            isValid = false
        }
        if (!lastName.trim()) {
            errorsCopy.lastName = 'Last name is required'
            isValid = false
        }
        if (!email.trim()) {
            errorsCopy.email = 'Email is required'
            isValid = false
        }
        setError(errorsCopy)
        return isValid
    }

    function pageTitle() {
        if (!id) {
            return <h2 className="text-center mt-3">Add Employee</h2>
        }
        return <h2 className="text-center mt-3">Update Employee</h2>
    }

    return (
        <div className="container mt-4">
            <br /><br />
            <div className="row">
                <div className="card col-md-6 offset-md-3">
                    {pageTitle()}
                    <div className="card-body">
                        <form>
                            <div className="form-group mb-3">
                                <label className="form-label">First Name:</label>
                                <input
                                    type="text"
                                    placeholder="Enter First Name"
                                    name="firstName"
                                    value={firstName}
                                    className={`form-control ${error.firstName ? 'is-invalid' : ''}`}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)}
                                ></input>
                                {error.firstName && <div className="invalid-feedback">{error.firstName}</div>}
                            </div>
                            <div className="form-group mb-3">
                                <label className="form-label">Last Name:</label>
                                <input
                                    type="text"
                                    placeholder="Enter Last Name"
                                    name="lastName"
                                    value={lastName}
                                    className={`form-control ${error.lastName ? 'is-invalid' : ''}`}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)}
                                ></input>
                                {error.lastName && <div className="invalid-feedback">{error.lastName}</div>}
                            </div>
                            <div className="form-group mb-3">
                                <label className="form-label">Email:</label>
                                <input
                                    type="email"
                                    placeholder="Enter Email"
                                    name="email"
                                    value={email}
                                    className={`form-control ${error.email ? 'is-invalid' : ''}`}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                                ></input>
                                {error.email && <div className="invalid-feedback">{error.email}</div>}
                            </div>
                            <button className="btn btn-success" type="submit" onClick={saveOrUpdateEmployee}>
                                Save
                            </button>
                        </form>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default EmployeeComponent

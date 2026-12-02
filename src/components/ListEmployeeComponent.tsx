import { useEffect, useState } from 'react'
import { getEmployees, deleteEmployee } from '../services/EmployeeService'
import {useNavigate, useLocation} from 'react-router-dom'

interface Employee {
  id: number
  firstName: string
  lastName: string
  email: string
}

const ListEmployeeComponent = () => {

  const [employees, setEmployees] = useState<Employee[]>([])
  const [error, setError] = useState<string | null>(null)

  const [loaded, setLoaded] = useState(false)
  const location = useLocation()
  const [message, setMessage] = useState<string | null>(
    (location.state as { message?: string } | null)?.message ?? null
  )

  const navigate = useNavigate()

  useEffect(() => {
    // Clear navigation state so the message does not reappear after a page refresh
    window.history.replaceState({}, '')
  }, [])

  useEffect(() => {
    getEmployees()
      .then((data) => {
        setEmployees(data)
        setLoaded(true)
      })
      .catch(() => setError('Could not load employees.'))
  }, [])

  function addNewEmployee() {
    navigate('/add-employee')
    console.log('Add new employee button clicked')
  }

  function updateEmployee(id: number) {
    navigate(`/edit-employee/${id}`)
  }

  async function removeEmployee(id: number) {
    if (!window.confirm('Are you sure you want to delete this employee?')) {
      return
    }

    try {
      await deleteEmployee(String(id))
      setEmployees((current) => current.filter((employee) => employee.id !== id))
      setError(null)
      setMessage('Employee has been removed')
    } catch {
      setError('Could not delete employee.')
    }
  }

  return (
    <div className="container mt-4">
      <h2>Employee List</h2>
      <button className="btn btn-primary mb-4 mt-4" onClick={addNewEmployee}>
        Add Employee
      </button>
      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      {loaded && employees.length === 0 && !error && (
        <div className="alert alert-info">No employees to display</div>
      )}
      <table className="table table-striped table-bordered">
        <thead>
          <tr>
            <th>ID</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td>{employee.id}</td>
              <td>{employee.firstName}</td>
              <td>{employee.lastName}</td>
              <td>{employee.email}</td>
              <td>
                <button className="btn btn-info btn-sm me-2" onClick={() => updateEmployee(employee.id)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => removeEmployee(employee.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ListEmployeeComponent

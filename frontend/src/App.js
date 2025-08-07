import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link as RouterLink, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { 
  AppBar, Toolbar, Typography, Button, Container, CircularProgress, 
  Alert, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, TablePagination, Box, TextField, Grid, Card, CardContent,
  IconButton, Tooltip
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  },
});

// --- Login Page ---
const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (event) => {
    event.preventDefault();
    if (username === 'admin' && password === 'password') {
      setError('');
      onLogin();
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SchoolIcon sx={{ m: 1, fontSize: 40 }} />
        <Typography component="h1" variant="h5">Admin Sign In</Typography>
        <Box component="form" onSubmit={handleLogin} noValidate sx={{ mt: 1 }}>
          <TextField margin="normal" required fullWidth id="username" label="Username" name="username" autoComplete="username" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} />
          <TextField margin="normal" required fullWidth name="password" label="Password" type="password" id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <Alert severity="error" sx={{ width: '100%', mt: 1 }}>{error}</Alert>}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>Sign In</Button>
        </Box>
      </Box>
    </Container>
  );
};

// --- Dashboard Home Page ---
const HomePage = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>Dashboard Overview</Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}><Card><CardContent><Typography color="text.secondary">Total Students</Typography><Typography variant="h5">30</Typography></CardContent></Card></Grid>
        <Grid item xs={12} md={4}><Card><CardContent><Typography color="text.secondary">Pass Percentage</Typography><Typography variant="h5">83.3%</Typography></CardContent></Card></Grid>
        <Grid item xs={12} md={4}><Card><CardContent><Typography color="text.secondary">Subjects Tracked</Typography><Typography variant="h5">6</Typography></CardContent></Card></Grid>
        <Grid item xs={12}><Paper sx={{p: 2}}><Typography variant="h6">Performance Chart</Typography><Typography>Chart component would be rendered here.</Typography></Paper></Grid>
      </Grid>
    </Container>
);

// --- Results List Page ---
const ResultsListPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const navigate = useNavigate();

  const fetchResults = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8888/api/results');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setResults(data);
    } catch (e) {
      setError(`Failed to fetch results: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResults(); }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this result?')) {
      try {
        const response = await fetch(`http://localhost:8888/api/results/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete');
        // Refresh the list after deleting
        fetchResults();
      } catch (e) {
        alert(`Error: ${e.message}`);
      }
    }
  };

  if (loading) return <Container sx={{ textAlign: 'center', mt: 4 }}><CircularProgress /></Container>;
  if (error) return <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>;

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1">Student Results</Typography>
        <Button component={RouterLink} to="/add" variant="contained" color="primary">Add New Result</Button>
      </Box>
      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Roll Number</TableCell>
                <TableCell>Student Name</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Marks</TableCell>
                <TableCell>Result</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {results.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((result) => (
                <TableRow hover key={result.id}>
                  <TableCell>{result.roll_number}</TableCell>
                  <TableCell>{result.student_name}</TableCell>
                  <TableCell>{result.subject}</TableCell>
                  <TableCell>{result.marks}</TableCell>
                  <TableCell><Typography color={result.result === 'Pass' ? 'green' : 'red'}>{result.result}</Typography></TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton onClick={() => navigate(`/edit/${result.id}`)}><EditIcon /></IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={() => handleDelete(result.id)}><DeleteIcon color="error" /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination rowsPerPageOptions={[10, 25, 50]} component="div" count={results.length} rowsPerPage={rowsPerPage} page={page} onPageChange={(e, newPage) => setPage(newPage)} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
      </Paper>
    </Container>
  );
};

// --- Add/Edit Form Page ---
const AddEditResultPage = () => {
    const { id } = useParams(); // Get ID from URL if editing
    const isEditMode = Boolean(id);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ student_name: '', roll_number: '', subject: '', marks: '' });
    const [formError, setFormError] = useState('');

    useEffect(() => {
        if (isEditMode) {
            const fetchResultData = async () => {
                try {
                    const response = await fetch(`http://localhost:8888/api/results/${id}`);
                    if (!response.ok) throw new Error('Result not found');
                    const data = await response.json();
                    setFormData(data);
                } catch (e) {
                    setFormError(e.message);
                }
            };
            fetchResultData();
        }
    }, [id, isEditMode]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        const url = isEditMode ? `http://localhost:8888/api/results/${id}` : 'http://localhost:8888/api/results';
        const method = isEditMode ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const responseData = await response.json();
            if (!response.ok) throw new Error(responseData.error || 'An error occurred');
            navigate('/results'); // Go back to the list on success
        } catch (err) {
            setFormError(err.message);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>{isEditMode ? 'Edit Result' : 'Add New Result'}</Typography>
            <Paper sx={{ p: 3 }}>
                <Box component="form" onSubmit={handleSubmit}>
                    <TextField name="student_name" label="Student Name" value={formData.student_name} onChange={handleChange} fullWidth required margin="normal" />
                    <TextField name="roll_number" label="Roll Number" value={formData.roll_number} onChange={handleChange} fullWidth required margin="normal" />
                    <TextField name="subject" label="Subject" value={formData.subject} onChange={handleChange} fullWidth required margin="normal" />
                    <TextField name="marks" label="Marks" type="number" value={formData.marks} onChange={handleChange} fullWidth required margin="normal" />
                    {formError && <Alert severity="error" sx={{ mt: 2 }}>{formError}</Alert>}
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button onClick={() => navigate('/results')} sx={{ mr: 1 }}>Cancel</Button>
                        <Button type="submit" variant="contained">{isEditMode ? 'Update Result' : 'Add Result'}</Button>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

// --- About Page ---
const AboutPage = () => (
  <Container sx={{ mt: 4 }}>
    <Typography variant="h4" component="h1" gutterBottom>About</Typography>
    <Typography variant="body1">This is the Student Results Dashboard for administrators.</Typography>
  </Container>
);

// --- Main Layout for Authenticated App ---
const DashboardLayout = ({ onLogout }) => {
    const navigate = useNavigate();
    const handleLogout = () => { onLogout(); navigate('/login'); };
    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <SchoolIcon sx={{mr: 1}}/>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>nueve admin</Typography>
                    <Button color="inherit" component={RouterLink} to="/">Dashboard</Button>
                    <Button color="inherit" component={RouterLink} to="/results">Results</Button>
                    <Button color="inherit" component={RouterLink} to="/add">Add Result</Button>
                    <Button color="inherit" onClick={handleLogout}>Logout</Button>
                </Toolbar>
            </AppBar>
            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/results" element={<ResultsListPage />} />
                    <Route path="/add" element={<AddEditResultPage />} />
                    <Route path="/edit/:id" element={<AddEditResultPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
        </>
    );
}

// --- Main App Component ---
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const handleLogin = () => setIsLoggedIn(true);
  const handleLogout = () => setIsLoggedIn(false);

  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Routes>
          {!isLoggedIn ? (
            <Route path="*" element={<LoginPage onLogin={handleLogin} />} />
          ) : (
            <Route path="/*" element={<DashboardLayout onLogout={handleLogout} />} />
          )}
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
import { 
  AppBar, Toolbar, Typography, Button, Container, CircularProgress, 
  Alert, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, TablePagination, Box, TextField, Grid, Card, CardContent
} from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import SchoolIcon from '@mui/icons-material/School'; // For dashboard icon

// A simple theme for a professional look
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

// --- Login Page Component ---
const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (event) => {
    event.preventDefault();
    // Sample credentials
    if (username === 'admin' && password === 'password') {
      setError('');
      onLogin();
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <SchoolIcon sx={{ m: 1, fontSize: 40 }} />
        <Typography component="h1" variant="h5">
          Admin Sign In
        </Typography>
        <Box component="form" onSubmit={handleLogin} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="username"
            label="Username"
            name="username"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <Alert severity="error" sx={{ width: '100%', mt: 1 }}>{error}</Alert>}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Sign In
          </Button>
        </Box>
      </Box>
    </Container>
  );
};


// --- Dashboard Home Page ---
const HomePage = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard Overview
      </Typography>
      <Grid container spacing={3}>
        {/* Example filler cards */}
        <Grid item xs={12} md={4} lg={3}>
          <Card>
            <CardContent>
              <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                Total Students
              </Typography>
              <Typography variant="h5" component="div">
                30
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4} lg={3}>
          <Card>
            <CardContent>
              <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                Pass Percentage
              </Typography>
              <Typography variant="h5" component="div">
                83.3%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4} lg={3}>
          <Card>
            <CardContent>
              <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                Subjects Tracked
              </Typography>
              <Typography variant="h5" component="div">
                6
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
            <Paper sx={{p: 2}}>
                <Typography variant="h6">Performance Chart</Typography>
                <Typography>Chart component would be rendered here.</Typography>
            </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};


// --- Results Page (Previously the main page) ---
const ResultsListPage = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch('http://localhost:8888/api/results');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setResults(data);
      } catch (e) {
        setError(`Failed to fetch results: ${e.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (loading) return <Container sx={{ textAlign: 'center', mt: 4 }}><CircularProgress /></Container>;
  if (error) return <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>;

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Student Results
      </Typography>
      <Button component={RouterLink} to="/add" variant="contained" color="primary" sx={{ mb: 2 }}>
        Add New Result
      </Button>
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
              </TableRow>
            </TableHead>
            <TableBody>
              {results.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((result) => (
                <TableRow hover key={result.id}>
                  <TableCell>{result.roll_number}</TableCell>
                  <TableCell>{result.student_name}</TableCell>
                  <TableCell>{result.subject}</TableCell>
                  <TableCell>{result.marks}</TableCell>
                  <TableCell>
                    <Typography color={result.result === 'Pass' ? 'green' : 'red'}>
                      {result.result}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={results.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Container>
  );
};

const AddEditResultPage = () => (
  <Container sx={{ mt: 4 }}>
    <Typography variant="h4" component="h1" gutterBottom>Add/Edit Result</Typography>
    <Alert severity="info">This form is under construction.</Alert>
  </Container>
);

const AboutPage = () => (
  <Container sx={{ mt: 4 }}>
    <Typography variant="h4" component="h1" gutterBottom>About</Typography>
    <Typography variant="body1">
      This is the Student Results Dashboard for administrators.
    </Typography>
  </Container>
);

// --- Main Layout for the authenticated part of the app ---
const DashboardLayout = ({ onLogout }) => {
    const navigate = useNavigate();
    const handleLogout = () => {
        onLogout();
        navigate('/login');
    };
    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <SchoolIcon sx={{mr: 1}}/>
                    <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                        nueve admin
                    </Typography>
                    <Button color="inherit" component={RouterLink} to="/">Dashboard</Button>
                    <Button color="inherit" component={RouterLink} to="/results">Results</Button>
                    <Button color="inherit" component={RouterLink} to="/add">Add/Edit</Button>
                    <Button color="inherit" component={RouterLink} to="/about">About</Button>
                    <Button color="inherit" onClick={handleLogout}>Logout</Button>
                </Toolbar>
            </AppBar>
            <main>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/results" element={<ResultsListPage />} />
                    <Route path="/add" element={<AddEditResultPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    {/* Redirect any other path to the dashboard home */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
        </>
    );
}

// --- Main App Component ---
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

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

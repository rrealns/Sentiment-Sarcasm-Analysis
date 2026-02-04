const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Determine the correct Python command for the current OS
const getPythonCommand = () => {
  // On Windows, 'python' might not be in the PATH or might point to the Windows Store version.
  // 'py' is often a reliable launcher for the correct installation.
  // We also check for 'python3' as a last resort.
  if (process.platform === 'win32') {
    return 'py'; // Try 'py' first on Windows
  }
  return 'python3'; // Use 'python3' for macOS/Linux
};

// Helper function to run Python scripts and handle output
function runPythonScript(script, args, res, errorMessage) {
  try {
    const pythonCommand = getPythonCommand();
    console.log(`Executing: ${pythonCommand} ${script} ${args.join(' ')}`);

    const pythonProcess = spawn(pythonCommand, [script, ...args], {
      cwd: __dirname // Ensure scripts run from the same directory as server.js
    });
    
    let dataString = '';
    let errorString = '';

    pythonProcess.stdout.on('data', (data) => {
      dataString += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      errorString += data.toString();
    });

    pythonProcess.on('close', (code) => {
      console.log(`--- Process finished with code: ${code} ---`);
      if (errorString) {
        console.error(`--- Python STDERR ---\n${errorString}`);
      }
      if (code !== 0) {
        return res.status(500).json({ error: `Script failed with code ${code}. Check terminal for details.` });
      }
      
      try {
        const result = JSON.parse(dataString);
        res.json(result);
      } catch (error) {
        console.error(`--- JSON PARSE ERROR ---\n${error}`);
        console.error(`--- Raw Output ---\n${dataString}`);
        res.status(500).json({ error: 'Failed to parse output from Python script.' });
      }
    });

  } catch (err) {
    console.error(`Failed to start Python process: ${err}`);
    res.status(500).json({ error: `Failed to start ${errorMessage}` });
  }
}

// Load data endpoint
app.get('/api/data', (req, res) => {
  runPythonScript('data_loader.py', [], res, 'Error loading data');
});

// Sentiment analysis endpoint
app.post('/api/sentiment', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text is required for sentiment analysis.' });
  }
  runPythonScript('sentiment_analysis.py', [text], res, 'Error analyzing sentiment');
});

// Sarcasm detection endpoint
app.post('/api/sarcasm', (req, res) => {
  const { text, alpha } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text is required for sarcasm detection.' });
  }
  runPythonScript('sarcasm_detection.py', [text, alpha || '0.75'], res, 'Error detecting sarcasm');
});

// Sample analysis endpoint
app.post('/api/sample-analysis', (req, res) => {
  const { sampleSize } = req.body;
  runPythonScript('sample_analysis.py', [sampleSize || '100'], res, 'Error analyzing samples');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Make sure your Python environment is set up correctly.`);
});
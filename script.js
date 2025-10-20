/**
 * BMI Calculator Application
 * Implements faceted navigation, card grid display, and theme switching
 */

class BMICalculator {
  constructor() {
    this.initializeElements();
    this.initializeEventListeners();
    this.initializeTheme();
    this.updateUI();
  }

  /**
   * Initialize DOM element references
   */
  initializeElements() {
    this.form = document.getElementById('bmiForm');
    this.resultsGrid = document.getElementById('resultsGrid');
    this.themeToggle = document.querySelector('.theme-toggle');
    this.heightInput = document.getElementById('height');
    this.weightInput = document.getElementById('weight');
    this.ageInput = document.getElementById('age');
    this.heightUnit = document.getElementById('heightUnit');
    this.weightUnit = document.getElementById('weightUnit');
    this.teenOnlyRow = document.querySelector('.teen-only');
  }

  /**
   * Set up event listeners for form interactions
   */
  initializeEventListeners() {
    // Form submission
    this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    // Unit system change
    document.querySelectorAll('input[name="units"]').forEach(radio => {
      radio.addEventListener('change', () => this.handleUnitsChange());
    });

    // Age group change
    document.querySelectorAll('input[name="ageGroup"]').forEach(radio => {
      radio.addEventListener('change', () => this.handleAgeGroupChange());
    });

    // Theme toggle
    this.themeToggle.addEventListener('click', () => this.toggleTheme());

    // Real-time input validation
    [this.heightInput, this.weightInput].forEach(input => {
      input.addEventListener('input', () => this.validateInput(input));
    });
  }

  /**
   * Initialize theme from localStorage or system preference
   */
  initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (systemPrefersDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  }

  /**
   * Handle form submission with latency budget compliance
   */
  async handleFormSubmit(e) {
    e.preventDefault();
    
    const startTime = performance.now();
    
    try {
      // Add loading state (< 100ms feedback)
      this.setLoadingState(true);
      
      const formData = this.getFormData();
      
      if (!this.validateFormData(formData)) {
        throw new Error('Please fill in all required fields with valid values');
      }

      const bmiResult = this.calculateBMI(formData);
      
      // Simulate minimal processing time if calculation was too fast
      const processingTime = performance.now() - startTime;
      if (processingTime < 100) {
        await new Promise(resolve => setTimeout(resolve, 100 - processingTime));
      }
      
      this.displayResults(bmiResult);
      this.scrollToResults();
      
    } catch (error) {
      this.showError(error.message);
    } finally {
      this.setLoadingState(false);
    }
  }

  /**
   * Extract form data from inputs
   */
  getFormData() {
    return {
      height: parseFloat(this.heightInput.value),
      weight: parseFloat(this.weightInput.value),
      age: this.ageInput.value ? parseInt(this.ageInput.value) : null,
      units: document.querySelector('input[name="units"]:checked').value,
      ageGroup: document.querySelector('input[name="ageGroup"]:checked').value,
      gender: document.querySelector('input[name="gender"]:checked').value
    };
  }

  /**
   * Validate form data
   */
  validateFormData(data) {
    if (!data.height || !data.weight) return false;
    if (data.height <= 0 || data.weight <= 0) return false;
    if (data.ageGroup === 'teen' && (!data.age || data.age < 13 || data.age > 19)) return false;
    return true;
  }

  /**
   * Calculate BMI and categorization
   */
  calculateBMI(data) {
    let { height, weight, units, ageGroup, age, gender } = data;

    // Convert to metric if needed
    if (units === 'imperial') {
      weight = weight * 0.453592; // lbs to kg
      height = height * 2.54; // inches to cm
    }

    // Convert height to meters
    const heightInMeters = height / 100;
    
    // Calculate BMI
    const bmi = weight / (heightInMeters * heightInMeters);
    
    // Determine category and recommendations
    let category, description, healthRisk;
    
    if (ageGroup === 'adult') {
      ({ category, description, healthRisk } = this.getAdultBMICategory(bmi));
    } else {
      ({ category, description, healthRisk } = this.getTeenBMICategory(bmi, age, gender));
    }

    return {
      bmi: bmi.toFixed(1),
      category,
      description,
      healthRisk,
      idealWeight: this.calculateIdealWeight(height / 100),
      units: units
    };
  }

  /**
   * Get BMI category for adults
   */
  getAdultBMICategory(bmi) {
    if (bmi < 18.5) {
      return {
        category: 'Underweight',
        description: 'Your BMI suggests you may be underweight. Consider consulting with a healthcare provider about healthy weight gain strategies.',
        healthRisk: 'May indicate malnutrition or other health issues'
      };
    } else if (bmi >= 18.5 && bmi < 25) {
      return {
        category: 'Normal Weight',
        description: 'Congratulations! Your BMI is in the healthy range. Maintain your current lifestyle with balanced diet and regular exercise.',
        healthRisk: 'Lowest risk for weight-related health problems'
      };
    } else if (bmi >= 25 && bmi < 30) {
      return {
        category: 'Overweight',
        description: 'Your BMI indicates you may be overweight. Small lifestyle changes in diet and exercise can help you reach a healthier weight.',
        healthRisk: 'Increased risk for type 2 diabetes, heart disease'
      };
    } else {
      return {
        category: 'Obese',
        description: 'Your BMI suggests obesity. We strongly recommend consulting with healthcare professionals for a comprehensive health plan.',
        healthRisk: 'High risk for various health complications'
      };
    }
  }

  /**
   * Get BMI category for teenagers (simplified)
   */
  getTeenBMICategory(bmi, age, gender) {
    // This is a simplified version. Real teen BMI uses percentile charts
    // which would require extensive data tables
    if (bmi < 17) {
      return {
        category: 'Underweight',
        description: 'Your BMI may be below the healthy range for your age. Please consult with a healthcare provider or school nurse.',
        healthRisk: 'May affect growth and development'
      };
    } else if (bmi >= 17 && bmi < 24) {
      return {
        category: 'Normal Weight',
        description: 'Your BMI appears to be in a healthy range for your age group. Keep up the good work with healthy habits!',
        healthRisk: 'Good health indicators for your age'
      };
    } else if (bmi >= 24 && bmi < 28) {
      return {
        category: 'Overweight',
        description: 'Your BMI may be above the healthy range. Talk to a parent, healthcare provider, or school counselor about healthy lifestyle choices.',
        healthRisk: 'May increase risk for adult health problems'
      };
    } else {
      return {
        category: 'High BMI',
        description: 'Your BMI is significantly above the healthy range. It\'s important to speak with a healthcare provider about healthy weight management.',
        healthRisk: 'Increased risk for health complications'
      };
    }
  }

  /**
   * Calculate ideal weight range
   */
  calculateIdealWeight(heightInMeters) {
    const minBMI = 18.5;
    const maxBMI = 24.9;
    
    const minWeight = (minBMI * heightInMeters * heightInMeters);
    const maxWeight = (maxBMI * heightInMeters * heightInMeters);
    
    return {
      min: minWeight.toFixed(1),
      max: maxWeight.toFixed(1)
    };
  }

  /**
   * Display calculation results in card grid
   */
  displayResults(result) {
    const categoryClass = result.category.toLowerCase().replace(/\s+/g, '-');
    const units = result.units === 'metric' ? 'kg' : 'lbs';
    
    this.resultsGrid.innerHTML = `
      <div class="result-card result-card--${categoryClass}">
        <div class="result-card__title">Your BMI</div>
        <div class="result-card__value">${result.bmi}</div>
        <div class="result-card__category">${result.category}</div>
        <div class="result-card__description">${result.description}</div>
      </div>
      
      <div class="result-card">
        <div class="result-card__title">Health Risk</div>
        <div class="result-card__value">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <div class="result-card__category">Risk Assessment</div>
        <div class="result-card__description">${result.healthRisk}</div>
      </div>
      
      <div class="result-card">
        <div class="result-card__title">Healthy Weight Range</div>
        <div class="result-card__value">${result.idealWeight.min} - ${result.idealWeight.max}</div>
        <div class="result-card__category">${units}</div>
        <div class="result-card__description">This range represents a BMI between 18.5 and 24.9, which is considered healthy for most adults.</div>
      </div>
    `;
    
    // Animate cards in
    setTimeout(() => {
      const cards = this.resultsGrid.querySelectorAll('.result-card');
      cards.forEach((card, index) => {
        setTimeout(() => {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        }, index * 100);
      });
    }, 50);
  }

  /**
   * Handle units change (metric/imperial) - FIXED: No recursive call to updateUI()
   */
  handleUnitsChange() {
    const units = document.querySelector('input[name="units"]:checked').value;
    
    if (units === 'metric') {
      this.heightUnit.textContent = 'cm';
      this.weightUnit.textContent = 'kg';
      this.heightInput.placeholder = '170';
      this.weightInput.placeholder = '70';
      this.heightInput.setAttribute('min', '50');
      this.heightInput.setAttribute('max', '300');
    } else {
      this.heightUnit.textContent = 'in';
      this.weightUnit.textContent = 'lbs';
      this.heightInput.placeholder = '67';
      this.weightInput.placeholder = '150';
      this.heightInput.setAttribute('min', '20');
      this.heightInput.setAttribute('max', '120');
    }
    
    // Clear existing values to avoid confusion
    this.heightInput.value = '';
    this.weightInput.value = '';
  }

  /**
   * Handle age group change
   */
  handleAgeGroupChange() {
    const ageGroup = document.querySelector('input[name="ageGroup"]:checked').value;
    
    if (ageGroup === 'teen') {
      this.teenOnlyRow.classList.add('show');
      this.ageInput.setAttribute('required', 'required');
    } else {
      this.teenOnlyRow.classList.remove('show');
      this.ageInput.removeAttribute('required');
      this.ageInput.value = '';
    }
  }

  /**
   * Update UI based on current selections - FIXED: Removed recursive calls
   */
  updateUI() {
    // Initialize UI without triggering change events
    this.handleAgeGroupChange();
    // Don't call handleUnitsChange() here to avoid recursion
  }

  /**
   * Validate individual input fields
   */
  validateInput(input) {
    const value = parseFloat(input.value);
    const min = parseFloat(input.getAttribute('min'));
    const max = parseFloat(input.getAttribute('max'));
    
    if (value && (value < min || value > max)) {
      input.style.borderColor = 'var(--color-obese)';
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.style.borderColor = 'var(--color-border)';
      input.removeAttribute('aria-invalid');
    }
  }

  /**
   * Set loading state for form
   */
  setLoadingState(loading) {
    const form = this.form.parentElement;
    if (loading) {
      form.classList.add('loading');
    } else {
      form.classList.remove('loading');
    }
  }

  /**
   * Scroll to results section smoothly
   */
  scrollToResults() {
    const resultsSection = document.querySelector('.results-section');
    resultsSection.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'start' 
    });
  }

  /**
   * Display error message
   */
  showError(message) {
    // Create or update error display
    let errorDiv = document.querySelector('.error-message');
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
      errorDiv.style.cssText = `
        background-color: var(--color-obese);
        color: white;
        padding: var(--spacing-sm);
        border-radius: var(--border-radius-sm);
        margin-top: var(--spacing-sm);
        text-align: center;
        font-size: var(--font-size-sm);
      `;
      this.form.appendChild(errorDiv);
    }
    
    errorDiv.textContent = message;
    errorDiv.setAttribute('role', 'alert');
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 5000);
  }
}

/**
 * Initialize application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  new BMICalculator();
});

/**
 * Performance monitoring for latency budgets
 */
if (typeof PerformanceObserver !== 'undefined') {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      // Log performance violations to console for debugging
      if (entry.duration > 100) {
        console.warn(`Performance budget exceeded: ${entry.name} took ${entry.duration.toFixed(2)}ms`);
      }
    }
  });
  
  observer.observe({ entryTypes: ['measure'] });
}

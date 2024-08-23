export const validateFields = (data, rules) => {
    let errors = {};
    
    for (const field in rules) {
      if (rules[field].required && !data[field]) {
        errors[field] = 'Este campo es obligatorio';
      }
   
    }
  
    return errors;
  };
  


export const hasPermission = (policy, scope) => {
    if (sessionStorage.getItem("menu") != null) {
        const policies = JSON.parse(sessionStorage.getItem("policies"));
        console.log(policies);
        return true;
    }
    return false;
  };
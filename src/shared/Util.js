
export const hasPermission = (policyName, scope) => {
    if (sessionStorage.getItem("policies") != null) {
        const policies = JSON.parse(sessionStorage.getItem("policies"));
        console.log(policies);
        for (const policy of policies) {
            if (policy.name == policyName) {
                if (policy.scopes.includes(scope)) {
                    return true;
                }
            }
        }
    }
    return false;
};
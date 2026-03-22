#!/bin/bash

# Script to update documentation when master branch is updated
# This script should be added to your CI/CD pipeline or git hooks

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo "Starting documentation update process..."

# Function to check if a file has changed
check_file_changes() {
    local file=$1
    if git diff --name-only HEAD~1 HEAD | grep -q "$file"; then
        return 0
    else
        return 1
    fi
}

# Update component documentation
update_component_docs() {
    local component=$1
    local doc_file="doc/components/${component}.md"
    
    if check_file_changes "components/${component}.js"; then
        echo -e "${GREEN}Updating documentation for ${component}...${NC}"
        # Add your documentation generation logic here
        # This could involve parsing the component file and updating the markdown
    fi
}

# Update service documentation
update_service_docs() {
    local service=$1
    local doc_file="doc/services/${service}.md"
    
    if check_file_changes "services/${service}.js"; then
        echo -e "${GREEN}Updating documentation for ${service}...${NC}"
        # Add your documentation generation logic here
    fi
}

# Update page documentation
update_page_docs() {
    local page=$1
    local doc_file="doc/pages/${page}.md"
    
    if check_file_changes "pages/${page}.js"; then
        echo -e "${GREEN}Updating documentation for ${page}...${NC}"
        # Add your documentation generation logic here
    fi
}

# Main documentation update process
main() {
    # Update component documentation
    for component in $(ls components/*.js 2>/dev/null); do
        component_name=$(basename "$component" .js)
        update_component_docs "$component_name"
    done

    # Update service documentation
    for service in $(ls services/*.js 2>/dev/null); do
        service_name=$(basename "$service" .js)
        update_service_docs "$service_name"
    done

    # Update page documentation
    for page in $(ls pages/*.js 2>/dev/null); do
        page_name=$(basename "$page" .js)
        update_page_docs "$page_name"
    done

    # Update architecture documentation if needed
    if check_file_changes "doc/ARCHITECTURE.md"; then
        echo -e "${GREEN}Updating architecture documentation...${NC}"
        # Add architecture documentation update logic
    fi

    echo -e "${GREEN}Documentation update complete!${NC}"
}

# Run the main function
main 
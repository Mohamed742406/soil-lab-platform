/* Page init handlers shared by several tests */
document.addEventListener('DOMContentLoaded', () => {
            // D6913 Init
            renderSieveManager();
            initializeTables();
            initializeGradationChart();
            document.getElementById('testDate').valueAsDate = new Date();
            updateSeparatorDisplay();
            
            // D1557 Init
            document.getElementById('proctor_testDate').valueAsDate = new Date();
            initializeProctorChart();
            
            // D4318 Init
            document.getElementById('d4318_testDate').valueAsDate = new Date();
            initD4318Tables();
            
            // D2216 Init
            document.getElementById('d2216_testDate').valueAsDate = new Date();
        });

        // =============================================
        // D6913 FUNCTIONS
        // =============================================
        
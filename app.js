// CoNNIE AI Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    
    // Global state
    let currentSection = 'dashboard';
    let isRecording = false;
    let transcriptInterval = null;
    let insightsInterval = null;
    let charts = {};

    // Meeting data
    const meetingData = {
        meetings: [
            {
                id: 1,
                title: "Q1 Strategy Review",
                date: "2025-01-15",
                participants: ["Alex Chen", "Sarah Wilson", "Mike Rodriguez"],
                status: "completed",
                duration: "45 min",
                actionItems: 5,
                insights: "Identified 3 key growth opportunities in enterprise segment"
            },
            {
                id: 2,
                title: "Client Onboarding - Acme Corp",
                date: "2025-01-14",
                participants: ["Alex Chen", "Jennifer Kim"],
                status: "completed",
                duration: "30 min",
                actionItems: 3,
                insights: "Client requires custom integration, timeline extended to 6 weeks"
            },
            {
                id: 3,
                title: "Weekly Sales Review",
                date: "2025-01-13",
                participants: ["Alex Chen", "Team"],
                status: "completed",
                duration: "60 min",
                actionItems: 7,
                insights: "Pipeline looks strong, need to focus on Q2 preparation"
            }
        ],
        metrics: {
            totalMeetings: 127,
            actionItemsCompleted: 342,
            crmUpdates: 89,
            timeSaved: "23.5 hours"
        },
        oprahInsights: [
            "Your discovery questions increased close rate by 18% this quarter",
            "Meetings with agenda prep are 40% more likely to have clear next steps",
            "Follow-up within 24 hours correlates with 60% higher engagement"
        ],
        recentActions: [
            {
                meeting: "Client Onboarding - Acme Corp",
                action: "Send technical requirements document",
                assignee: "Jennifer Kim",
                dueDate: "2025-01-17",
                status: "pending"
            },
            {
                meeting: "Q1 Strategy Review",
                action: "Schedule enterprise demo for next week",
                assignee: "Mike Rodriguez",
                dueDate: "2025-01-20",
                status: "completed"
            },
            {
                meeting: "Weekly Sales Review",
                action: "Update pipeline projections",
                assignee: "Alex Chen",
                dueDate: "2025-01-18",
                status: "pending"
            }
        ]
    };

    // Initialize the application
    function init() {
        setupEventListeners();
        populateData();
        setTimeout(initializeCharts, 500);
        setupResponsive();
    }

    // Setup all event listeners
    function setupEventListeners() {
        console.log('Setting up event listeners...');

        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.getAttribute('data-section');
                console.log('Navigation clicked:', section);
                if (section) {
                    switchSection(section);
                }
            });
        });

        // Profile dropdown
        const profileBtn = document.getElementById('profileBtn');
        const profileDropdown = document.getElementById('profileDropdown');
        
        if (profileBtn && profileDropdown) {
            profileBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Profile button clicked');
                profileDropdown.classList.toggle('show');
            });

            document.addEventListener('click', function(e) {
                if (!profileBtn.contains(e.target)) {
                    profileDropdown.classList.remove('show');
                }
            });
        }

        // Sidebar toggle for mobile
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Sidebar toggle clicked');
                sidebar.classList.toggle('open');
            });
        }

        // Recording button
        const recordingBtn = document.getElementById('recordingBtn');
        if (recordingBtn) {
            recordingBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Recording button clicked');
                toggleRecording();
            });
        }

        // Meeting filters
        document.querySelectorAll('.filter-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const filter = this.getAttribute('data-filter');
                console.log('Filter clicked:', filter);
                if (filter) {
                    filterMeetings(filter);
                }
            });
        });

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', function(e) {
                console.log('Search input:', e.target.value);
                handleSearch(e.target.value);
            });
        }

        // Quick action buttons
        document.querySelectorAll('.quick-action-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const actionText = this.textContent.trim();
                console.log('Quick action clicked:', actionText);
                handleQuickAction(actionText);
            });
        });

        // Voice search button
        const voiceSearchBtn = document.querySelector('.voice-search-btn');
        if (voiceSearchBtn) {
            voiceSearchBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Voice search clicked');
                showNotification('Voice search activated', 'info');
            });
        }

        // Notification button
        const notificationBtn = document.querySelector('.notification-btn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Notification button clicked');
                showNotification('You have 3 new notifications', 'info');
            });
        }

        // Toggle buttons in settings
        document.querySelectorAll('.toggle-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Toggle button clicked');
                this.classList.toggle('active');
                const isActive = this.classList.contains('active');
                this.textContent = isActive ? 'ON' : 'OFF';
            });
        });

        // Connect buttons in CRM section
        document.querySelectorAll('.connect-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('Connect button clicked');
                const self = this;
                self.textContent = 'Connecting...';
                setTimeout(function() {
                    self.textContent = 'Connected ✓';
                    self.style.background = '#22C55E';
                    const statusCard = self.closest('.status-card');
                    if (statusCard) {
                        statusCard.classList.remove('disconnected');
                        statusCard.classList.add('connected');
                    }
                }, 2000);
            });
        });

        console.log('Event listeners setup complete');
    }

    // Switch between sections
    function switchSection(sectionName) {
        console.log('Switching to section:', sectionName);

        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(function(btn) {
            btn.classList.remove('active');
        });

        const activeNavBtn = document.querySelector('[data-section="' + sectionName + '"]');
        if (activeNavBtn) {
            activeNavBtn.classList.add('active');
        }

        // Update content
        document.querySelectorAll('.content-section').forEach(function(section) {
            section.classList.remove('active');
        });

        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        currentSection = sectionName;

        // Initialize section-specific functionality
        if (sectionName === 'analytics') {
            setTimeout(function() {
                initializeAnalyticsCharts();
            }, 100);
        }

        showNotification('Switched to ' + sectionName + ' section', 'info');
    }

    // Toggle recording functionality
    function toggleRecording() {
        const recordingBtn = document.getElementById('recordingBtn');
        const statusIndicator = document.querySelector('.status-indicator');
        const statusText = document.querySelector('.status-text');

        if (!recordingBtn) return;

        isRecording = !isRecording;

        if (isRecording) {
            recordingBtn.innerHTML = '<span class="icon">⏹️</span> Stop Recording';
            recordingBtn.classList.add('recording');
            if (statusIndicator) statusIndicator.classList.add('recording');
            if (statusText) statusText.textContent = 'Recording in Progress';

            startLiveTranscript();
            startLiveInsights();
            showNotification('Recording started - AI insights will appear shortly', 'info');
        } else {
            recordingBtn.innerHTML = '<span class="icon">🔴</span> Start Recording';
            recordingBtn.classList.remove('recording');
            if (statusIndicator) statusIndicator.classList.remove('recording');
            if (statusText) statusText.textContent = 'Ready to Record';

            stopLiveTranscript();
            stopLiveInsights();
            showNotification('Recording stopped', 'info');
        }
    }

    // Start live transcript simulation
    function startLiveTranscript() {
        const transcriptViewer = document.getElementById('transcriptViewer');
        if (!transcriptViewer) return;

        const sampleTranscript = [
            "Alex Chen: Good morning everyone, thanks for joining today's strategy session.",
            "Sarah Wilson: Happy to be here. I've prepared the Q1 analysis we discussed.",
            "Alex Chen: Perfect. Let's start with the enterprise segment performance.",
            "Mike Rodriguez: I notice we're seeing increased interest from mid-market clients.",
            "Sarah Wilson: That aligns with our market research. The demand is definitely there."
        ];

        let currentLine = 0;
        transcriptViewer.innerHTML = '';

        transcriptInterval = setInterval(function() {
            if (currentLine < sampleTranscript.length && isRecording) {
                const p = document.createElement('p');
                p.textContent = sampleTranscript[currentLine];
                p.style.marginBottom = '8px';
                p.style.opacity = '0';
                p.style.transition = 'opacity 0.3s ease';

                transcriptViewer.appendChild(p);

                setTimeout(function() {
                    p.style.opacity = '1';
                }, 100);

                transcriptViewer.scrollTop = transcriptViewer.scrollHeight;
                currentLine++;
            }
        }, 3000);
    }

    // Start live insights simulation
    function startLiveInsights() {
        const liveInsights = document.getElementById('liveInsights');
        if (!liveInsights) return;

        const sampleInsights = [
            "🎯 Key topic identified: Enterprise segment expansion",
            "📊 Sentiment analysis: Positive discussion tone",
            "💡 Action item detected: Schedule enterprise demo",
            "🔍 Follow-up opportunity: Mid-market client outreach",
            "✅ Decision point: Q2 strategy alignment needed"
        ];

        let currentInsight = 0;
        liveInsights.innerHTML = '';

        insightsInterval = setInterval(function() {
            if (currentInsight < sampleInsights.length && isRecording) {
                const div = document.createElement('div');
                div.className = 'live-insight-item';
                div.textContent = sampleInsights[currentInsight];
                div.style.padding = '8px 12px';
                div.style.marginBottom = '8px';
                div.style.backgroundColor = 'rgba(230, 57, 126, 0.1)';
                div.style.borderRadius = '6px';
                div.style.opacity = '0';
                div.style.transition = 'opacity 0.3s ease';

                liveInsights.appendChild(div);

                setTimeout(function() {
                    div.style.opacity = '1';
                }, 100);

                liveInsights.scrollTop = liveInsights.scrollHeight;
                currentInsight++;
            }
        }, 4000);
    }

    function stopLiveTranscript() {
        if (transcriptInterval) {
            clearInterval(transcriptInterval);
        }
    }

    function stopLiveInsights() {
        if (insightsInterval) {
            clearInterval(insightsInterval);
        }
    }

    // Filter meetings
    function filterMeetings(filter) {
        document.querySelectorAll('.filter-btn').forEach(function(btn) {
            btn.classList.remove('active');
        });

        const activeFilterBtn = document.querySelector('[data-filter="' + filter + '"]');
        if (activeFilterBtn) {
            activeFilterBtn.classList.add('active');
        }

        const meetingItems = document.querySelectorAll('.meeting-item');
        meetingItems.forEach(function(item) {
            if (filter === 'all') {
                item.style.display = 'block';
            } else {
                const title = item.querySelector('.meeting-title').textContent.toLowerCase();
                const shouldShow = title.includes(filter.toLowerCase()) ||
                    (filter === 'sales' && title.includes('strategy')) ||
                    (filter === 'internal' && title.includes('review'));
                item.style.display = shouldShow ? 'block' : 'none';
            }
        });

        showNotification('Filtered meetings by: ' + filter, 'info');
    }

    // Handle search
    function handleSearch(query) {
        if (!query.trim()) {
            clearSearchResults();
            return;
        }

        const searchResults = meetingData.meetings.filter(function(meeting) {
            return meeting.title.toLowerCase().includes(query.toLowerCase()) ||
                meeting.insights.toLowerCase().includes(query.toLowerCase());
        });

        displaySearchResults(searchResults, query);
        showNotification('Found ' + searchResults.length + ' matching meetings', 'info');
    }

    function displaySearchResults(results, query) {
        const meetingItems = document.querySelectorAll('.meeting-item');
        meetingItems.forEach(function(item) {
            const title = item.querySelector('.meeting-title').textContent;
            const shouldHighlight = results.some(function(result) {
                return result.title === title;
            });

            if (shouldHighlight) {
                item.style.border = '2px solid #E6397E';
                item.style.transform = 'scale(1.02)';
                item.style.opacity = '1';
            } else {
                item.style.border = '';
                item.style.transform = '';
                item.style.opacity = '0.5';
            }
        });
    }

    function clearSearchResults() {
        const meetingItems = document.querySelectorAll('.meeting-item');
        meetingItems.forEach(function(item) {
            item.style.border = '';
            item.style.transform = '';
            item.style.opacity = '';
        });
    }

    // Handle quick actions
    function handleQuickAction(actionText) {
        switch (actionText) {
            case 'Start Recording':
                switchSection('meetings');
                setTimeout(function() {
                    toggleRecording();
                }, 500);
                break;
            case 'Schedule Meeting':
                showNotification('Meeting scheduler opened', 'info');
                break;
            case 'View Reports':
                switchSection('analytics');
                break;
        }
    }

    // Show notification
    function showNotification(message, type) {
        type = type || 'info';
        const notification = document.createElement('div');
        notification.className = 'notification notification-' + type;
        notification.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            background: var(--color-surface);
            border: 1px solid var(--color-border);
            border-radius: 8px;
            padding: 16px;
            color: var(--color-text);
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1001;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            font-size: 14px;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(function() {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(function() {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Populate data
    function populateData() {
        populateMetrics();
        populateOprahInsights();
        populateRecentMeetings();
        populateMeetingSummaries();
        populateActionItems();
        populateCRMUpdates();
    }

    function populateMetrics() {
        const metrics = meetingData.metrics;
        const totalMeetingsEl = document.getElementById('totalMeetings');
        const actionItemsEl = document.getElementById('actionItemsCompleted');
        const crmUpdatesEl = document.getElementById('crmUpdates');
        const timeSavedEl = document.getElementById('timeSaved');

        if (totalMeetingsEl) totalMeetingsEl.textContent = metrics.totalMeetings;
        if (actionItemsEl) actionItemsEl.textContent = metrics.actionItemsCompleted;
        if (crmUpdatesEl) crmUpdatesEl.textContent = metrics.crmUpdates;
        if (timeSavedEl) timeSavedEl.textContent = metrics.timeSaved;
    }

    function populateOprahInsights() {
        const container = document.getElementById('oprahInsights');
        if (!container) return;

        const insights = meetingData.oprahInsights;

        container.innerHTML = insights.map(function(insight) {
            return '<div class="insight-card">' + insight + '</div>';
        }).join('');
    }

    function populateRecentMeetings() {
        const container = document.getElementById('recentMeetingsList');
        if (!container) return;

        const meetings = meetingData.meetings;

        container.innerHTML = meetings.map(function(meeting) {
            return `
                <div class="meeting-item" data-meeting-id="${meeting.id}">
                    <div class="meeting-item-header">
                        <h4 class="meeting-title">${meeting.title}</h4>
                        <span class="meeting-status ${meeting.status}">${meeting.status}</span>
                    </div>
                    <div class="meeting-item-meta">
                        <span>${meeting.date}</span>
                        <span>${meeting.duration} • ${meeting.actionItems} actions</span>
                    </div>
                </div>`;
        }).join('');

        // Bind click events for meeting items
        setTimeout(function() {
            const newMeetingItems = container.querySelectorAll('.meeting-item');
            newMeetingItems.forEach(function(item) {
                item.addEventListener('click', function(e) {
                    e.preventDefault();
                    const meetingId = this.getAttribute('data-meeting-id');
                    showNotification('Opening meeting details for ID: ' + meetingId, 'info');
                });
            });
        }, 100);
    }

    function populateMeetingSummaries() {
        const container = document.getElementById('meetingSummaries');
        if (!container) return;

        const meetings = meetingData.meetings.slice(0, 2);

        container.innerHTML = meetings.map(function(meeting) {
            return `
                <div class="meeting-summary-item">
                    <h4>${meeting.title}</h4>
                    <p>${meeting.insights}</p>
                    <div class="meeting-meta">
                        <span>${meeting.date} • ${meeting.participants.length} participants</span>
                    </div>
                </div>`;
        }).join('');
    }

    function populateActionItems() {
        const container = document.getElementById('actionItems');
        if (!container) return;

        const actions = meetingData.recentActions;

        container.innerHTML = actions.map(function(action) {
            return `
                <div class="action-item">
                    <div class="action-item-header">
                        <h4>${action.action}</h4>
                        <span class="action-status ${action.status}">${action.status}</span>
                    </div>
                    <p>From: ${action.meeting}</p>
                    <div class="action-meta">
                        <span>Assigned to: ${action.assignee}</span>
                        <span>Due: ${action.dueDate}</span>
                    </div>
                </div>`;
        }).join('');
    }

    function populateCRMUpdates() {
        const container = document.getElementById('crmUpdates');
        if (!container) return;

        const updates = [
            { contact: "Acme Corp", action: "Updated deal status", time: "2 hours ago" },
            { contact: "TechStart Inc", action: "Added new contact", time: "4 hours ago" },
            { contact: "Enterprise Co", action: "Meeting scheduled", time: "1 day ago" }
        ];

        container.innerHTML = updates.map(function(update) {
            return `
                <div class="update-item">
                    <div>
                        <strong>${update.contact}</strong>
                        <p>${update.action}</p>
                    </div>
                    <span class="update-time">${update.time}</span>
                </div>`;
        }).join('');
    }

    // Initialize charts
    function initializeCharts() {
        initializeMeetingTrendsChart();
    }

    function initializeMeetingTrendsChart() {
        const ctx = document.getElementById('meetingTrendsChart');
        if (!ctx) return;

        if (charts.meetingTrends) {
            charts.meetingTrends.destroy();
        }

        charts.meetingTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Meetings',
                    data: [15, 22, 18, 35, 28, 42],
                    borderColor: '#E6397E',
                    backgroundColor: 'rgba(230, 57, 126, 0.1)',
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Action Items',
                    data: [45, 67, 54, 89, 76, 98],
                    borderColor: '#553366',
                    backgroundColor: 'rgba(85, 51, 102, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#D8D8D8'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#D8D8D8'
                        },
                        grid: {
                            color: 'rgba(216, 216, 216, 0.1)'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#D8D8D8'
                        },
                        grid: {
                            color: 'rgba(216, 216, 216, 0.1)'
                        }
                    }
                }
            }
        });
    }

    function initializeAnalyticsCharts() {
        initializeMeetingDistributionChart();
        initializeCompletionRateChart();
    }

    function initializeMeetingDistributionChart() {
        const ctx = document.getElementById('meetingDistributionChart');
        if (!ctx) return;

        if (charts.meetingDistribution) {
            charts.meetingDistribution.destroy();
        }

        charts.meetingDistribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Sales Calls', 'Client Onboarding', 'Internal Meetings', 'Strategy Sessions'],
                datasets: [{
                    data: [35, 25, 25, 15],
                    backgroundColor: ['#E6397E', '#553366', '#1FB8CD', '#FFC185'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#D8D8D8',
                            padding: 20
                        }
                    }
                }
            }
        });
    }

    function initializeCompletionRateChart() {
        const ctx = document.getElementById('completionRateChart');
        if (!ctx) return;

        if (charts.completionRate) {
            charts.completionRate.destroy();
        }

        charts.completionRate = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Completion Rate (%)',
                    data: [85, 92, 78, 95],
                    backgroundColor: '#E6397E',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#D8D8D8'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#D8D8D8'
                        },
                        grid: {
                            color: 'rgba(216, 216, 216, 0.1)'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            color: '#D8D8D8',
                            callback: function(value) {
                                return value + '%';
                            }
                        },
                        grid: {
                            color: 'rgba(216, 216, 216, 0.1)'
                        }
                    }
                }
            }
        });
    }

    // Setup responsive behavior
    function setupResponsive() {
        function handleResize() {
            if (window.innerWidth <= 768) {
                document.body.classList.add('mobile');
            } else {
                document.body.classList.remove('mobile');
                const sidebar = document.getElementById('sidebar');
                if (sidebar) {
                    sidebar.classList.remove('open');
                }
            }

            // Resize charts
            Object.keys(charts).forEach(function(key) {
                const chart = charts[key];
                if (chart && chart.resize) {
                    setTimeout(function() {
                        chart.resize();
                    }, 100);
                }
            });
        }

        window.addEventListener('resize', handleResize);
        handleResize();
    }

    // CSS animations for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'k':
                    e.preventDefault();
                    const searchInput = document.getElementById('searchInput');
                    if (searchInput) {
                        searchInput.focus();
                    }
                    break;
                case '1':
                    e.preventDefault();
                    switchSection('dashboard');
                    break;
                case '2':
                    e.preventDefault();
                    switchSection('meetings');
                    break;
                case '3':
                    e.preventDefault();
                    switchSection('analytics');
                    break;
            }
        }
    });

    // Initialize the application
    init();
    
    console.log('CoNNIE AI Dashboard initialized successfully');
});
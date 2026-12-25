Quantum-Inspired Fuel Consumption Prediction & Green Fleet Optimization
A decision-support prototype for improving fuel efficiency in cargo shipping and transportation fleets through fuel prediction and multi-objective optimization.

Problem Statement: SIH26138
Domain: Sustainable Transportation · Maritime Logistics · AI/ML · Optimization
Overview
Fuel consumption is a major operational cost in maritime and road logistics. Fuel usage depends on factors such as vehicle or vessel speed, payload, route conditions, weather, and operational constraints.

This project proposes an intelligent fleet planning system that evaluates alternative journey configurations and recommends plans that reduce fuel consumption, operating costs, and carbon emissions while respecting delivery deadlines.
Key Features
- Hybrid fuel prediction: Combines physics-based fuel estimation with machine learning.
- Multi-objective optimization: Evaluates fuel consumption, cost, emissions, and delivery time.
- Route and speed planning: Identifies efficient combinations of travel routes and operating speeds.
- Fleet allocation: Evaluates suitable vessels or vehicles based on cargo, capacity, and efficiency.
- Quantum-inspired optimization: Explores an experimental optimization approach and benchmarks it against classical algorithms.
- What-if simulation: Evaluates changes in fuel prices, weather, delivery deadlines, and mechanical efficiency.
- Explainable recommendations: Presents the reasoning and trade-offs behind each recommended plan.
- Dynamic re-optimization: Envisions updated recommendations when operating conditions change.
- Visual simulation: Includes a Three.js-based 3D maritime digital twin concept and 2D nautical route visualization.
System Workflow
```mermaid
flowchart TD
    A[Operational Data] --> B[Data Preprocessing]
    B --> C[Physics-Based Baseline and ML Fuel Prediction]
    C --> D[Generate Feasible Fleet Plans]
    D --> E[Classical Optimization]
    D --> F[Quantum-Inspired Optimization]
    E --> G[Evaluate Fuel, Cost, CO2 and Delivery Time]
    F --> G
    G --> H[Rank Feasible Plans]
    H --> I[Explainable Recommendation]
    I --> J[Map and Simulation Dashboard]
    J --> K[Monitor Changes and Re-optimize]
    K --> D
```
Input and Output
Input	Examples
Fleet information	Vessel or vehicle type, speed, cargo capacity, engine efficiency
Cargo	Payload weight, delivery deadline
Route	Distance, alternative routes, operating constraints
Environment	Wind, waves, ocean currents, weather and traffic
Economics	Fuel price and operating costs
The system aims to recommend three types of plans:
Plan	Objective
Lowest Cost	Minimize total operational expenditure
Lowest Emissions	Minimize estimated fuel usage and CO₂ emissions
Balanced	Balance cost, emissions and delivery time
Example Scenario
Consider a cargo vessel transporting goods from Mumbai to Dubai.
Parameter	Plan A	Plan B	Plan C
Speed	20 knots	16 knots	18 knots
Estimated fuel	120 tonnes	85 tonnes	100 tonnes
Travel time	3 days	4 days	3.5 days
If the delivery deadline is 3.5 days, Plan C offers lower estimated fuel consumption than Plan A while satisfying the deadline.

Figures are hypothetical and are provided only to illustrate the decision-making process.
Optimization Approach
1. Estimate fuel consumption for each candidate plan.
2. Filter plans that violate capacity, delivery, or operational constraints.
3. Evaluate feasible plans using classical multi-objective optimization.
4. Compare the results against a quantum-inspired approach.
5. Recommend plans based on the selected priorities and display relevant trade-offs.
Quantum-inspired optimization refers to classical computational techniques inspired by quantum optimization principles; it does not imply that a quantum computer is required.
Applications
- Cargo shipping and maritime fleet management
- Road freight and logistics planning
- Fleet fuel-cost monitoring
- Sustainable transportation planning
- Operational scenario analysis
Prototype Scope
This README describes the project's intended architecture and feature scope. The 3D visualization was part of the prototype design; the implementation and validation status of individual prediction and optimization components should be checked against the repository. The system is not presented as a validated production routing or navigation tool.
Getting Started
Clone or download this repository and follow the setup instructions for the actual frontend and backend dependencies in the source code.
Future Scope
- Integrate real-world vessel telemetry and weather data.
- Calibrate fuel prediction models against measured consumption.
- Validate classical and quantum-inspired optimization on identical datasets.
- Expand modelling for road freight fleets.
- Measure actual fuel savings, emission reductions, and operational reliability.
B.Tech Computer Science & Engineering

Fr. C. Rodrigues Institute of Technology, Vashi

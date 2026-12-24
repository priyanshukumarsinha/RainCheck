"use client";

import { motion } from "framer-motion";

import { EXAMPLE_HOME, EXAMPLE_TEXT, exampleReport } from "src/lib/exampleHome";

const { financials } = exampleReport();
const rupees = (value: number) => `${value < 0 ? "-" : ""}₹${Math.abs(value).toLocaleString("en-IN")}`;

const figures = [
  { title: "Installation", value: rupees(EXAMPLE_HOME.installationCost_INR), desc: "The cost you enter" },
  { title: "Savings", value: rupees(financials.annualSavings_INR), desc: "A year, at piped water prices" },
  { title: "Payback", value: `${financials.paybackYears} years`, desc: "Shorter if you buy tanker water" },
  { title: "After 10 years", value: rupees(financials.netSavings10yr), desc: "Savings minus the cost" },
];

export default function FinancialFeasibility() {
  return (
    <section className="relative min-h-[100vh] w-full flex flex-col items-center justify-center bg-[#0B0B0C] text-gray-200 overflow-hidden px-6">
      {/* Ambient glows */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-[-150px] left-[10%] w-[600px] h-[600px] bg-amber-400/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-150px] right-[10%] w-[700px] h-[700px] bg-cyan-400/10 blur-[160px] rounded-full" />
      </div>

      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-4xl text-center"
      >
        <h2 className="text-4xl sm:text-5xl font-light text-white mb-6">
          Financial Feasibility Simulation
        </h2>

        <p className="text-gray-400 text-lg leading-relaxed mb-16">
          An honest look at the money for {EXAMPLE_TEXT}.
        </p>

        {/* Financial summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {figures.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-[#101012]/60 border border-white/5 backdrop-blur-md rounded-2xl p-6 text-left hover:border-amber-400/40 transition-all duration-300"
            >
              <h3 className="text-lg text-gray-300 font-medium mb-2">
                {item.title}
              </h3>
              <p className="text-3xl font-semibold text-amber-400 mb-1">
                {item.value}
              </p>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom text */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-16 text-gray-400 text-sm"
        >
          Piped water is cheap, so savings alone pay back slowly. RainCheck shows this before you spend.
        </motion.p>
      </motion.div>
    </section>
  );
}

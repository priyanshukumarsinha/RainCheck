"use client";

import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";

import { EXAMPLE_HOME, EXAMPLE_TEXT, exampleReport } from "src/lib/exampleHome";

const example = exampleReport();
const thousandLitres = (litres: number) => Math.round(litres / 100) / 10;

const rainfallData = example.charts.monthlyRainfallTrend.map(({ month, netHarvest_L }) => ({
  month,
  collected: thousandLitres(netHarvest_L),
  needed: Math.round((example.summary.annualDemand_kL / 12) * 10) / 10,
}));

const waterData = [
  { name: "Needed", volume: example.summary.annualDemand_kL },
  { name: "Collected", volume: example.summary.annualHarvest_kL },
  { name: "Used", volume: thousandLitres(example.hydrology.usedWater_L) },
  { name: "Overflow", volume: thousandLitres(example.hydrology.overflowLoss_L) },
];

const savingsData = example.charts.costBenefitTrend.map(({ year, savings_INR }) => ({ year, savings: savings_INR }));

export default function ResultsAnalytics() {
  return (
    <section className="relative py-32 bg-[#080808] text-gray-100 overflow-hidden">
      {/* 🌌 Animated Ambient Background */}
      <div className="absolute inset-0 -z-10">
        <motion.div
          animate={{
            background: [
              "radial-gradient(circle at 20% 30%, rgba(34,211,238,0.15), transparent 70%)",
              "radial-gradient(circle at 80% 70%, rgba(251,191,36,0.15), transparent 70%)",
              "radial-gradient(circle at 40% 60%, rgba(16,185,129,0.15), transparent 70%)",
            ],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            repeatType: "mirror",
          }}
          className="absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0B]/70 via-[#0B0B0C]/80 to-[#0E0E10]/90 backdrop-blur-[2px]" />
      </div>

      {/* ✨ Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center mb-20 max-w-3xl mx-auto px-6"
      >
        <h2 className="text-5xl font-light mb-6">
          Results &{" "}
          <span className="bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 bg-clip-text text-transparent font-medium">
            Visual Analytics
          </span>
        </h2>
        <p className="text-gray-300 text-lg">
          An example for {EXAMPLE_TEXT}. Water costs ₹{EXAMPLE_HOME.waterCost_INR_L * 1000} per 1,000 litres.
        </p>
      </motion.div>

      {/* 📊 Dashboard Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 px-8">
        {/* Rainfall vs Demand */}
        <Card title="Rain Collected vs Water Needed (thousand litres)" accent="text-cyan-300" hoverBorder="hover:border-cyan-400/30">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={rainfallData}>
              <XAxis dataKey="month" stroke="#777" />
              <YAxis stroke="#777" />
              <Tooltip contentStyle={{ backgroundColor: "#0C0E0F", border: "1px solid #333", color: "#fff" }} />
              <Line type="monotone" dataKey="collected" name="Collected" stroke="#22d3ee" strokeWidth={2.5} dot={{ r: 3, fill: "#22d3ee" }} />
              <Line type="monotone" dataKey="needed" name="Needed" stroke="#facc15" strokeWidth={2.5} dot={{ r: 3, fill: "#facc15" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Recharge vs Consumption */}
        <Card title="Where the Water Goes (thousand litres a year)" accent="text-emerald-300" hoverBorder="hover:border-emerald-400/30">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={waterData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
              <XAxis dataKey="name" stroke="#777" />
              <YAxis stroke="#777" />
              <Tooltip contentStyle={{ backgroundColor: "#0C0E0F", border: "1px solid #333", color: "#fff" }} />
              <Bar dataKey="volume" name="Volume" fill="#22c55e" radius={6} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Savings Projection */}
        <Card title="Savings Each Year (₹)" accent="text-amber-300" hoverBorder="hover:border-amber-400/30">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={savingsData}>
              <XAxis dataKey="year" stroke="#777" />
              <YAxis stroke="#777" />
              <Tooltip contentStyle={{ backgroundColor: "#0C0E0F", border: "1px solid #333", color: "#fff" }} />
              <Line type="monotone" dataKey="savings" stroke="#fbbf24" strokeWidth={2.5} dot={{ r: 3, fill: "#facc15" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Tank Recommendation */}
        <Card title="Tank Size and Days Covered" accent="text-blue-300" hoverBorder="hover:border-blue-400/30">
          <table className="w-full text-sm text-gray-200">
            <thead>
              <tr className="text-left border-b border-gray-700/50">
                <th className="pb-2">Size</th>
                <th className="pb-2">Days the tank is enough</th>
              </tr>
            </thead>
            <tbody>
              {example.charts.tankReliability.map(({ size, reliability }) => (
                <tr key={size} className="hover:bg-white/5 transition-all duration-200">
                  <td className="py-2">{size.toLocaleString("en-IN")} L</td>
                  <td className="py-2 text-amber-300">{reliability}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

    </section>
  );
}

/* 🎨 Reusable Card Component */
function Card({ children, title, accent, hoverBorder }: { children: React.ReactNode; title: string; accent: string; hoverBorder: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.015 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={`relative bg-white/[0.03] backdrop-blur-xl rounded-3xl p-8 border border-white/10 transition-all duration-500 ${hoverBorder}`}
    >
      <h3 className={`text-xl font-medium mb-4 ${accent}`}>{title}</h3>
      {children}
    </motion.div>
  );
}

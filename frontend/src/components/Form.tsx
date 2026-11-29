import { useState } from "react";
import { useForm } from "react-hook-form";
import type { FieldError } from "react-hook-form";
import { ArrowUpRight, Check, ChevronRight, Loader2 } from "lucide-react";

import {
  formFields,
  type ExpenseCategory,
  type FormValues,
} from "../constants/FormFields";

import { BACKEND_URL } from "../constant";

function Form() {
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>(
    formFields[0].name,
  );

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const activeCategory = formFields.find(
    (category) => category.name === selectedCategory,
  )!;

  const categoryErrors = errors[activeCategory.name] as
    | Record<string, FieldError | undefined>
    | undefined;

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    setSaved(false);
    setErrorMsg("");

    try {
      const response = await fetch(`${BACKEND_URL}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save expenses");
      }

      setSaved(true);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onChange={() => {
        setSaved(false);
        setErrorMsg("");
      }}
      className="min-h-[calc(100vh-12rem)] w-full overflow-hidden border-y border-gray-200 bg-white"
    >
      <div className="flex min-h-[calc(100vh-12rem)] flex-col md:flex-row">
        {/* LEFT SIDEBAR */}
        <aside className="w-full shrink-0 border-b border-gray-100 bg-gray-50 p-4 md:min-h-full md:w-60 md:border-b-0 md:border-r lg:w-72 lg:p-6">
          <p className="mb-5 hidden px-2 text-xs font-semibold uppercase tracking-wider text-gray-400 md:block">
            Categories
          </p>

          <nav className="flex gap-2 overflow-x-auto md:flex-col">
            {formFields.map((category) => {
              const active = selectedCategory === category.name;

              return (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => setSelectedCategory(category.name)}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm transition md:w-full ${
                    active
                      ? "bg-green-800 font-medium text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <span>{category.label}</span>

                  {active && <ChevronRight size={17} />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* RIGHT CONTAINER */}
        <section className="min-w-0 flex-1 p-5 sm:p-6 lg:p-8">
          {/* DATE AND SUBMIT BUTTON */}
          <div className="mb-8 flex flex-col gap-3 border-b border-gray-100 pb-6 sm:flex-row sm:items-start sm:justify-end">
            <div>
              <div>
                <h1>Add Expenses</h1>
              </div>
              <div>
                <div>
                  <input
                    type="date"
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 sm:w-auto"
                    {...register("date", {
                      required: "Please select a date",
                    })}
                  />

                  {errors.date && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.date.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <ArrowUpRight size={17} />
                  )}

                  {loading ? "Saving..." : "Save Expense"}
                </button>
              </div>
            </div>
          </div>

          {/* SELECTED CATEGORY */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800">
              {activeCategory.label}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the amount spent on each item.
            </p>
          </div>

          {/* ITEM CARDS */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {activeCategory.items.map((item) => {
              const error = categoryErrors?.[item];

              return (
                <div
                  key={item}
                  className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-3 transition hover:border-green-300 hover:shadow-sm sm:p-4"
                >
                  {/* Future image slot */}

                  <p className="mb-3 truncate text-sm font-medium text-gray-800">
                    {item}
                  </p>

                  <div className="relative mt-auto">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                      ₹
                    </span>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="0.00"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-7 pr-2 text-sm text-gray-800 outline-none transition ${
                        error
                          ? "border-red-500 focus:ring-2 focus:ring-red-100"
                          : "border-gray-200 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                      }`}
                      {...register(`${activeCategory.name}.${item}` as const, {
                        setValueAs: (value) =>
                          value === "" ? undefined : Number(value),
                        min: {
                          value: 0,
                          message: "Cannot be negative",
                        },
                      })}
                    />
                  </div>

                  {error?.message && (
                    <p className="mt-1 text-xs text-red-500">{error.message}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* SUCCESS MESSAGE */}
          {saved && (
            <div className="mt-6 flex items-center gap-2 rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-700">
              <Check size={17} />
              Expenses saved successfully.
            </div>
          )}

          {/* ERROR MESSAGE */}
          {errorMsg && (
            <div className="mt-6 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              {errorMsg}
            </div>
          )}
        </section>
      </div>
    </form>
  );
}

export default Form;

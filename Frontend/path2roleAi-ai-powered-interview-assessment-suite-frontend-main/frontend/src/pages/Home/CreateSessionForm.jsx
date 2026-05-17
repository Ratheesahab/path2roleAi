import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';

import Input from '../../components/inputs/Input';
import SpinnerLoader from '../../components/Loader/SpinnerLoader';

import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const CreateSessionForm = () => {
    const [formData, setFormData] = useState({
        role: "",
        experience: "",
        topicsToFocus: "",
        difficulty: "Medium",
        description: "",
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const navigate = useNavigate();

    const handleChange = (key, value) => {
        setFormData((prevData) => ({
            ...prevData,
            [key]: value,
        }));
    };

    const handleCreateSession = async (e) => {
        e.preventDefault();

        const { role, experience, topicsToFocus, difficulty } = formData;
        if (!role || !experience || !topicsToFocus) {
            setError("Pls fill all the required details.");
            return;
        }

        setError("");
        setIsLoading(true);
        
        // AI API call to generate questions
        try {
            const aiResponse = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
                role,
                experience,
                topicsToFocus,
                difficulty,
                numberOfQuestions: 20,
            });
            
            const generatedQuestions = aiResponse.data;

            const response = await axiosInstance.post(API_PATHS.SESSION.CREATE, {
                ...formData,
                questions: generatedQuestions,
            });

            if (response.data?.session?._id) {
                navigate(`/interview-prep/${response.data?.session?._id}`);
            }
        } catch (error) {
            if (error.response && error.response.data.message) {
                setError(error.response.data.message);
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-[90vw] md:w-[35vw] p-7 flex flex-col justify-center">
            <h3 className="text-lg font-semibold text-black">
                Start a new Interview Journey
            </h3>

            <p className="text-xs text-slate-700 mt-[5px] mb-3">
                Fill out a few quick details and unlock your personalized set of interview questions!
            </p>

            <form onSubmit={handleCreateSession} className='flex flex-col gap-3'>
                <Input
                    value={formData.role}
                    onChange={({ target }) => handleChange("role", target.value)}
                    label="Target Role"
                    placeholder="(e.g. Software Engineer, Frontend Developer, UI/UX Designer etc.)"
                    type="text"
                />
                <Input
                    value={formData.experience}
                    onChange={({ target }) => handleChange("experience", target.value)}
                    label="Experience"
                    placeholder="(e.g. 1 year, 2 years, 3 years etc.)"
                    type="number"
                />
                <Input
                    value={formData.topicsToFocus}
                    onChange={({ target }) => handleChange("topicsToFocus", target.value)}
                    label="Topics To Focus"
                    placeholder="(Comma Separated, e.g. React, Node.js, Python etc.)"
                    type="text"
                />
                <div className="flex flex-col gap-1">
                    <label className="text-[13px] text-slate-800 font-medium">Difficulty Level</label>
                    <select
                        value={formData.difficulty}
                        onChange={(e) => handleChange("difficulty", e.target.value)}
                        className="text-sm bg-transparent border border-slate-300 px-3 py-2 rounded outline-none focus:border-orange-500"
                    >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                    </select>
                </div>
                <Input
                    value={formData.description}
                    onChange={({ target }) => handleChange("description", target.value)}
                    label="Description"
                    placeholder="(Any specific goals or notes for this session)"
                    type="text"
                />

                {error && <p className="text-red-500 text-xs pb-2.5">{error}</p>}

                <button
                    type="submit"
                    className="btn-primary w-full mt-2 flex items-center justify-center gap-2"
                    disabled={isLoading}
                >
                    {isLoading && <SpinnerLoader />} Create Session
                </button>
            </form>
        </div>
    )
}

export default CreateSessionForm